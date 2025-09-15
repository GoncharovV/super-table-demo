import { useEffect, useState } from 'react';


export interface ScrollSyncRAFLoopOptions {
  timeout?: number;
  onStart?: () => void;
  onStop?: () => void;
}

type EmptyCallback = () => void;

// Возвращаемые типы из setTimeout и requestAnimationFrame могут отличаться в зависимости от окружения
// Браузер или Node.js. Самый надежный способ – зафиксировать типы вот так

type TimeoutId = ReturnType<typeof setTimeout>;
type RafId = ReturnType<typeof requestAnimationFrame>;

/**
 * Частоты вызова события onScroll, как ни странно, не хватает, чтобы получить плавный скролл.
 * Поэтому, для обеспечения максимальной плавности, синхронизация происходит на каждый animation frame.
 * 
 * Но нужно отследить момент, когда запускать цикл requestAnimationFrame.
 * 
 * - onScrollStart – запустили цикл синхронизации
 * - onScrollEnd – остановили цикл синхронизации
 * 
 * Но таких событий не существует. Поэтому эмулируем иначе:
 * Когда вызывается событие onScroll, запускаем цикл requestAnimationFrame и ставим таймер его остановки через TIMEOUT времени (1 секунду).
 * А если во время ожидания остановки onScroll вызывается ещё раз, просто откладываем остановку ещё на один TIMEOUT
 * 
 * Для решения этой задачи написан данный класс. Смысл в том, чтобы вызывать метод start, когда произойдет onScroll.
 * Тогда класс подпишется на requestAnimationFrame. Следить за отпиской не нужно. Она произойдет автоматически через TIMEOUT
 */
export class RafLoop {

  private static readonly DEFAULT_TIMEOUT = 1000;

  private rafId: RafId | null = null;

  private stopTimeoutId: TimeoutId | null = null;

  private callback: EmptyCallback = () => {};

  private options: ScrollSyncRAFLoopOptions = {};

  constructor(options: ScrollSyncRAFLoopOptions = {}) {
    this.options = options;

    this.run = this.run.bind(this);
    this.stop = this.stop.bind(this);
  }

  public run(callback: EmptyCallback) {
    this.callback = callback;

    this.stop();

    this.options.onStart?.();

    const _run = () => {
      this.rafId = requestAnimationFrame(() => {
        this.callback();

        _run();
      });
    };

    // Запустили бесконечный цикл requestAnimationFrame
    _run();

    const timeout = this.options.timeout ?? RafLoop.DEFAULT_TIMEOUT;

    // Ставим таймер остановки цикла requestAnimationFrame
    this.stopTimeoutId = setTimeout(() => {
      this.stop();
    }, timeout);
  }

  public stop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }

    if (this.stopTimeoutId) {
      clearTimeout(this.stopTimeoutId);
    }

    this.options.onStop?.();
  }

}


export function useRafLoop(options?: ScrollSyncRAFLoopOptions) {
  const [loop] = useState(() => new RafLoop(options));

  useEffect(() => {
    return () => loop.stop();
  });

  return {
    run: loop.run,
    stop: loop.stop,
  };
}
