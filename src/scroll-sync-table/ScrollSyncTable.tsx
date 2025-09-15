/* eslint-disable @stylistic/comma-dangle */
import { CSSProperties, useCallback, useEffect, useRef, useState } from 'react';
import { flexRender, Table as TableType } from '@tanstack/react-table';

import { getSizeStyles } from '../table/utils';

import styles from './ScrollSyncTable.module.css';


export interface ScrollSyncTable<TData> {
  table: TableType<TData>;
}

export const ScrollSyncTable = <TData,>(props: ScrollSyncTable<TData>) => {
  const { table } = props;

  const headerRow = table.getHeaderGroups()[0].headers;

  const [tableWidth, setTableWidth] = useState(0);
  const [rowContentWidth, setRowContentWidth] = useState(0);

  const [scrollX, setScrollX] = useState(0);
  const [scrollY, setScrollY] = useState(0);

  const scrollableCenterRef = useRef<HTMLDivElement>(null);
  const scrollableLeftYRef = useRef<HTMLDivElement>(null);
  const scrollableRightYRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const trackerXRef = useRef<HTMLDivElement>(null);
  const trackerYRef = useRef<HTMLDivElement>(null);

  const timeoutId = useRef<number>(null);
  const marker = useRef<boolean>(true);

  const [loop] = useState(() => new ScrollSyncRAFLoop(() => {
    let text = '';

    if (trackerXRef.current) {
      text += `--scroll-x: ${trackerXRef.current.scrollLeft}px;`;
    }

    if (trackerYRef.current) {
      text += `--scroll-y: ${trackerYRef.current.scrollTop}px;`;

      scrollableLeftYRef.current!.scrollTop = trackerYRef.current.scrollTop;
      scrollableRightYRef.current!.scrollTop = trackerYRef.current.scrollTop;
      scrollableCenterRef.current!.scrollTop = trackerYRef.current.scrollTop;
    }

    rootRef.current!.style.cssText += text;
  }));

  const startSync = useCallback(() => {
    clearTimeout(timeoutId.current!);
    marker.current = true;


    timeoutId.current = setTimeout(() => {
      marker.current = false;
    }, 1000);
  }, []);

  const onScrollMain = useCallback(() => {
    trackerXRef.current = scrollableCenterRef.current;
    trackerYRef.current = scrollableCenterRef.current;

    loop.start();
  }, []);

  const onScrollLeftY = useCallback(() => {
    trackerYRef.current = scrollableLeftYRef.current;

    loop.start();
  }, []);

  const onScrollRightY = useCallback(() => {
    trackerYRef.current = scrollableRightYRef.current;

    loop.start();
  }, []);


  //   useEffect(() => {
  //     const run = () => {
  //       requestAnimationFrame(() => {
  //         run();
  //       });
  //     };

  //     run();
  //   }, []);


  return (
    <div
      className={styles.table}
      style={{
        '--table-width': `${tableWidth}px`,
        '--table-row-width': `${983}px`,
        '--table-row-height': `${40}px`,
        '--table-rows-count': `${table.getRowModel().rows.length}`,
        // '--scroll-x': `${scrollX}px`,
        // '--scroll-y': `${scrollY}px`,
      } as CSSProperties}
      ref={(ref) => {
        if (ref) {
          setTableWidth(ref.clientWidth);
        }
        rootRef.current = ref;
      }}
    >

      <div className={styles.left}>
        <div className={styles.wrapper}>
          <div className={styles.header}>

          </div>
          <div className={styles.body} onScroll={onScrollLeftY} ref={scrollableLeftYRef}>
            <div className={styles.leftSizeContainer}>
              <div className={styles.sticky}>
                <div className={styles.absolute}>
                  {table.getRowModel().rows.map((row) => {
                    return (
                      <div
                        key={row.id}
                        role="row"
                        className={styles.row}
                      >
                        <div
                          className={styles.rowContent}
                        >
                          <div
                            role="cell"
                          >
                            <button type="button" style={{ width: 50, height: 20 }}>{row.index + 1}</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      <div className={styles.main}>
        <div className={styles.wrapper}>
          <div className={styles.header}>
            <div className={styles.mainSizeHeaderContainer}>
              <div className={styles.sticky}>
                <div className={styles.absolute}>
                  <div className={styles.headerRow}>
                    {headerRow.map((header) => {
                      return (
                        <div
                          key={header.id}
                          role="cell"
                          style={getSizeStyles(header.column)}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                        </div>
                      );
                    })}
                  </div>

                </div>
              </div>
            </div>

          </div>
          <div className={styles.body} onScroll={onScrollMain} ref={scrollableCenterRef}>
            <div className={styles.mainSizeContainer}>
              <div className={styles.sticky}>
                <div className={styles.absolute}>
                  {table.getRowModel().rows.map((row) => {
                    const centerCells = row.getCenterVisibleCells();

                    return (
                      <div key={row.id} className={styles.rowWrapper + ' ' + (row.index % 6 === 0 ? styles.short : '')}>
                        <div
                          role="row"
                          className={styles.row + ' ' + (row.index % 4 === 0 ? styles.striped : '')}
                        >
                          <div
                            className={styles.rowContent}
                          >
                            {centerCells.map((cell) => {
                              return (
                                <div
                                  key={cell.id}
                                  role="cell"
                                  style={getSizeStyles(cell.column)}
                                >
                                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>


          </div>
        </div>
      </div>

      <div className={styles.left + ' ' + styles.right}>
        <div className={styles.wrapper}>
          <div className={styles.header}>

          </div>
          <div className={styles.body} onScroll={onScrollRightY} ref={scrollableRightYRef}>
            <div className={styles.leftSizeContainer}>
              <div className={styles.sticky}>
                <div className={styles.absolute}>
                  {table.getRowModel().rows.map((row) => {
                    return (
                      <div
                        key={row.id}
                        role="row"
                        className={styles.row}
                      >
                        <div
                          className={styles.rowContent}
                        >
                          <div
                            role="cell"
                          >
                            <button type="button" style={{ width: 50, height: 20 }}>{row.index + 1}</button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>


    </div>
  );
};

class ScrollSyncRAFLoop {

  private rafId: number | null = null;

  private stopTimeoutId: number | null = null;

  private callback: () => void;

  constructor(callback: () => void) {
    this.callback = callback;
  }


  public start() {
    this.stop();

    console.log('START');

    if (this.stopTimeoutId) {
      clearTimeout(this.stopTimeoutId);
    }

    const run = () => {
      this.rafId = requestAnimationFrame(() => {
        this.callback();
        console.log('RAF');


        run();
      });
    };

    run();

    this.stopTimeoutId = setTimeout(() => {
      this.stop();
    }, 1000);
  }

  public stop() {
    console.log('STOP');
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
    }
  }

}
