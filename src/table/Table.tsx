/* eslint-disable @stylistic/comma-dangle */
import { CSSProperties, useState } from 'react';
import { flexRender, Table as TableType } from '@tanstack/react-table';

import { getSizeStyles } from './utils';

import styles from './Table.module.css';


export interface TableProps<TData> {
  table: TableType<TData>;
}

export const Table = <TData,>(props: TableProps<TData>) => {
  const { table } = props;

  const headerRow = table.getHeaderGroups()[0].headers;

  const [tableWidth, setTableWidth] = useState(0);
  const [rowContentWidth, setRowContentWidth] = useState(0);

  const ACTIONS_WIDTH = 100;


  return (
    <div
      className={styles.table}
      style={{ '--table-width': `${tableWidth}px` } as CSSProperties}
      ref={(ref) => {
        if (ref) {
          setTableWidth(ref.clientWidth);
        }
      }}
    >
      <div className={styles.scrollable}>
        <div className={styles.content}>
          <div className={styles.main}>
            <div role="row" className={styles.headerRow} style={{ '--left-actions-width': `${100}px`, '--right-actions-width': `${100}px` } as CSSProperties}>
              {/* <div className={styles.leftStickyContainer}>
                {true && <div className={styles.leftActions}>1</div>}
              </div> */}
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
              {/* <div className={styles.rightStickyContainer}>
                {true && <div className={styles.rightActions}>1</div>}
              </div> */}
            </div>

            {table.getRowModel().rows.map((row) => {
              const centerCells = row.getCenterVisibleCells();

              const isHasLeftActions = row.index % 6 !== 4;
              const isHasRightActions = row.index % 6 !== 1;

              const leftActionsWidth = isHasLeftActions ? ACTIONS_WIDTH : 0;
              const rightActionsWidth = isHasRightActions ? ACTIONS_WIDTH : 0;

              return (
                <div
                  key={row.id}
                  role="row"
                  className={styles.row}
                  style={{ '--left-actions-width': `${leftActionsWidth}px`, '--right-actions-width': `${rightActionsWidth}px` } as CSSProperties}
                >
                  <div className={styles.leftStickyContainer}>
                    {isHasLeftActions && <div className={styles.leftActions}>1</div>}
                    <div className={styles.rowHover} />
                  </div>

                  <div className={styles.rowBackside}>
                    <div className={styles.rowBackside} />
                  </div>


                  <div
                    className={styles.rowContent}
                    ref={(ref) => {
                      if (ref) {
                        setRowContentWidth(ref.clientWidth);
                      }
                    }}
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

                  <div className={styles.rightStickyContainer}>
                    {isHasRightActions && <div className={styles.rightActions}>1</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
