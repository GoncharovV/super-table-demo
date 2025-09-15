/* eslint-disable @stylistic/comma-dangle */
import {
  CSSProperties,
  FC,
  MouseEvent,
  PropsWithChildren,
  RefObject,
  useCallback,
  useImperativeHandle,
  useRef,
  useState
} from 'react';
import AutoSizer from 'react-virtualized-auto-sizer';
import cn from 'classnames';
import { Cell, flexRender, Header, Table as TableType } from '@tanstack/react-table';

import { getSizeStyles } from '../table/utils';
import { useRafLoop } from './raf';

import styles from './styles.module.css';


export interface RealTableProps<TData> {
  table: TableType<TData>;
}

const TABLE_ROW_HEIGHT = 40;
const TABLE_ROWS_GAP = 10;
const SCROLLBAR_WIDTH = 15;

export const RealTable = <TData,>(props: RealTableProps<TData>) => {
  const { table } = props;

  const [visibleRowPartWidth, setVisibleRowPartWidth] = useState(0);

  const imperativeRowHoverRef = useRef<RowHoverProps>({
    onRowHoverEnter: () => {},
    onRowHoverLeave: () => {},
  });

  const { current: { onRowHoverEnter, onRowHoverLeave } } = imperativeRowHoverRef;


  const rootRef = useRef<HTMLDivElement>(null);

  const scrollableCenterXYRef = useRef<HTMLDivElement>(null);
  const scrollableLeftYRef = useRef<HTMLDivElement>(null);
  const scrollableTopXRef = useRef<HTMLDivElement>(null);

  const trackerXRef = useRef<HTMLDivElement>(null);
  const trackerYRef = useRef<HTMLDivElement>(null);

  const { run } = useRafLoop({
    onStop: () => {
    //   if (scrollableLeftYRef.current && trackerYRef.current) {
    //     scrollableLeftYRef.current.scrollTop = trackerYRef.current.scrollTop;
    //   }
    //   if (scrollableCenterXYRef.current && trackerYRef.current) {
    //     scrollableCenterXYRef.current.scrollTop = trackerYRef.current.scrollTop;
    //   }
    //   if (scrollableTopXRef.current && trackerXRef.current) {
    //     scrollableTopXRef.current.scrollLeft = trackerXRef.current.scrollLeft;
    //   }
    }
  });

  const onStartScroll = useCallback(() => {
    run(() => {
      if (!rootRef.current) return;

      if (trackerXRef.current) {
        rootRef.current.style.setProperty('--scroll-x', `${trackerXRef.current.scrollLeft}px`);
      }

      if (trackerYRef.current) {
        rootRef.current.style.setProperty('--scroll-y', `${trackerYRef.current.scrollTop}px`);
      }
    });
  }, [run]);


  const onScrollMain = useCallback(() => {
    trackerXRef.current = scrollableCenterXYRef.current;
    trackerYRef.current = scrollableCenterXYRef.current;

    onStartScroll();
  }, [onStartScroll]);

  const onScrollLeftY = useCallback(() => {
    trackerYRef.current = scrollableLeftYRef.current;

    onStartScroll();
  }, [onStartScroll]);

  const onScrollTopX = useCallback(() => {
    trackerXRef.current = scrollableTopXRef.current;

    onStartScroll();
  }, [onStartScroll]);

  const headerLeftPinnedHeaders = table.getLeftHeaderGroups()[0].headers;
  const centerHeaders = table.getCenterHeaderGroups()[0].headers;

  const tableHeight = getTableHeight(table) + SCROLLBAR_WIDTH;
  const tableRowMainPartWidth = getTableRowMainPartWidth(table);
  const tableRowHeight = TABLE_ROW_HEIGHT;

  const leftPinnedCellsWidth = getLeftPinnedCellsWidth(table);

  return (
    <div
      className={styles.table}
      style={{
        '--table-row-height': `${40}px`,
        '--table-left-pinned-cells-width': `${leftPinnedCellsWidth}px`,
        '--table-visible-row-part-width': `${visibleRowPartWidth}px`,
      } as CSSProperties}
      ref={(ref) => {
        rootRef.current = ref;
      }}
    >
      {/* <RowHover imperativeRef={imperativeRowHoverRef} rootRef={rootRef} /> */}

      <div className={styles.left}>
        <div className={styles.section} style={{ height: rootRef.current?.clientHeight }}>
          <div className={styles.header}>
            <div role="row" className={styles.headerRow}>
              <div role="cell" className={styles.leftAction}>actions</div>

              {headerLeftPinnedHeaders.map(renderHeaderCell)}
            </div>
          </div>


          <div className={styles.body} onScroll={onScrollLeftY} ref={scrollableLeftYRef}>
            <div style={{ width: '100%', height: tableHeight }}>
              <div className={styles.stickyAnchor}>
                <div className={styles.anchoredContent}>
                  {table.getRowModel().rows.map((row) => {
                    const isStriped = row.index % 5 === 0;
                    const isHoverable = true;

                    return (
                      <div
                        key={row.id}
                        role="row"
                        className={cn(styles.row, { [styles.striped]: isStriped })}
                      >
                        <div className={styles.rowContent}>
                          <div role="cell" className={styles.leftAction}>actions</div>

                          <div
                            className={styles.leftPinnedCells}
                            onMouseEnter={isHoverable ? onRowHoverEnter : undefined}
                            onMouseLeave={isHoverable ? onRowHoverLeave : undefined}
                          >
                            {row.getLeftVisibleCells().map(renderCell)}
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
        <AutoSizer>
          {({ width, height }) => (
            <div className={styles.section} style={{ width, height }}>
              <div className={styles.header} onScroll={onScrollTopX} ref={scrollableTopXRef}>
                <ScrollableContent width={tableRowMainPartWidth} height={tableRowHeight}>
                  <div className={styles.headerRow}>
                    {centerHeaders.map(renderHeaderCell)}
                  </div>
                </ScrollableContent>
              </div>

              <div className={styles.body} onScroll={onScrollMain} ref={scrollableCenterXYRef}>
                {/* TODO: Actions width. Задуматься про ресайз последней колонки */}
                <ScrollableContent width={tableRowMainPartWidth} height={tableHeight}>
                  {table.getRowModel().rows.map((row) => {
                    const centerCells = row.getCenterVisibleCells();

                    if (row.index === 0) {
                      setVisibleRowPartWidth(width - 20);
                    }

                    const isHasActions = row.index % 4 === 0;
                    const isStriped = row.index % 5 === 0;
                    const isHoverable = true;

                    return (
                      <div
                        key={row.id}
                        role="row"
                        className={cn(styles.row, { [styles.striped]: isStriped, [styles.hoverable]: isHoverable })}
                        // TODO: scrollbar width
                        style={{ width: width - 20 }}

                      >
                        <div
                          className={styles.rowContent}
                          onMouseEnter={isHoverable ? onRowHoverEnter : undefined}
                          onMouseLeave={isHoverable ? onRowHoverLeave : undefined}
                        >
                          <div
                            className={styles.cells}
                          >
                            {isStriped && <div className={styles.stripedBackground} />}
                            {centerCells.map(renderCell)}
                          </div>
                        </div>

                        {isHasActions && (
                          <div className={styles.rowActions}>
                            <Actions />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </ScrollableContent>
              </div>
            </div>
          )}
        </AutoSizer>
      </div>
    </div>
  );
};


function renderHeaderCell(header: Header<any, any>) {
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
}

function renderCell(cell: Cell<any, any>) {
  return (
    <div
      key={cell.id}
      role="cell"
      style={getSizeStyles(cell.column)}
    >
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </div>
  );
}

function getTableHeight(table: TableType<any>) {
  return (table.getRowCount() * TABLE_ROW_HEIGHT) + (TABLE_ROWS_GAP * table.getRowCount());
}

function getTableRowMainPartWidth(table: TableType<any>) {
  return table.getRowModel().rows[0].getCenterVisibleCells()
    .map((cell) => cell.column.getSize())
    .reduce((acc, size) => acc + size, 0);
}


function getLeftPinnedCellsWidth(table: TableType<any>) {
  const row = table.getRowModel().rows[0];

  return row.getLeftVisibleCells().map((cell) => cell.column.getSize())
    .reduce((acc, size) => acc + size, 0);
}

const Actions = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      onClick={alert}
    >
      <path d="M15 6.66669C15.4601 6.66669 15.8328 7.0396 15.833 7.49969V16.6667C15.833 17.587 15.0873 18.3335 14.167 18.3337H5.83301C4.91269 18.3335 4.167 17.587 4.16699 16.6667V7.49969C4.16716 7.0396 4.53986 6.66669 5 6.66669H15ZM12.0537 1.66669C12.3323 1.66669 12.5925 1.80602 12.7471 2.03778L13.0859 2.54559C13.2405 2.77742 13.5007 2.91668 13.7793 2.91669H16.25C16.4801 2.91669 16.667 3.10356 16.667 3.33368V4.58368C16.6668 4.81364 16.48 4.99969 16.25 4.99969H3.75C3.52 4.99969 3.33319 4.81364 3.33301 4.58368V3.33368C3.33301 3.10356 3.51988 2.91669 3.75 2.91669H6.2207C6.49932 2.91668 6.75951 2.77742 6.91406 2.54559L7.25293 2.03778C7.40749 1.80602 7.66771 1.66669 7.94629 1.66669H12.0537Z" fill="#8C8988" />
    </svg>
  );
};

interface RowHoverProps {
  onRowHoverEnter: (event: MouseEvent) => void;
  onRowHoverLeave: () => void;
}

const RowHover: FC<{ imperativeRef: RefObject<RowHoverProps>; rootRef: RefObject<HTMLDivElement | null>; }> = ({ imperativeRef, rootRef }) => {
  const [hoveredRowTopOffset, setHoveredRowTopOffset] = useState<number | null>(null);
  const [hoveredRowRightOffset, setHoveredRowRightOffset] = useState<number | null>(null);

  const onRowHoverEnter = useCallback((event: MouseEvent) => {
    if (event.target instanceof HTMLDivElement) {
      console.log(event.currentTarget);
      console.log(event.currentTarget.getBoundingClientRect());

      const targetRect = event.currentTarget.getBoundingClientRect();

      console.log('targetRect', targetRect.right);


      setHoveredRowRightOffset(targetRect.right - targetRect.width - 150 - 20);
      setHoveredRowTopOffset(targetRect.top);
    }
  }, []);

  const onRowHoverLeave = useCallback(() => {
    setHoveredRowTopOffset(null);
    setHoveredRowRightOffset(null);
  }, []);

  useImperativeHandle(imperativeRef, () => ({
    onRowHoverEnter,
    onRowHoverLeave,
  }));

  if (!hoveredRowTopOffset || !hoveredRowRightOffset) {
    return null;
  }

  return <div className={styles.rowHover} style={{ top: hoveredRowTopOffset, right: hoveredRowRightOffset }} />;
};


interface ScrollableContentProps extends PropsWithChildren {
  width: CSSProperties['width'];
  height: CSSProperties['height'];
}

const ScrollableContent: FC<ScrollableContentProps> = (props) => {
  const { width, height, children } = props;

  return (
    <div style={{ width, height }}>
      <div className={styles.stickyAnchor}>
        <div className={styles.anchoredContent}>
          {children}
        </div>
      </div>
    </div>
  );
};
