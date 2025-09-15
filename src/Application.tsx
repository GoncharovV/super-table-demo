import { FC } from 'react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';

import { ClipTest } from './clip-test/ClipTest';
import { RealTable } from './real-table/real-table';
import { ScrollSyncTable } from './scroll-sync-table/ScrollSyncTable';
import { TEST_TABLE_COLUMNS, TEST_TABLE_DATA } from './table/MOCKS';
import { Table } from './table/Table';


export const Application: FC = () => {
  const table = useReactTable({
    data: TEST_TABLE_DATA,
    columns: TEST_TABLE_COLUMNS,
    getCoreRowModel: getCoreRowModel(),
    state: {
      columnPinning: {
        left: ['name'],
      },
    },
  });

  return (
    <div style={{ width: 1200, height: 1000, border: '1px dashed rgba(242, 168, 15, 0.4)', margin: '0 auto', paddingTop: 100 }}>
      {/* <Table table={table} /> */}
      {/* <ScrollSyncTable table={table} /> */}

      <RealTable table={table} />
      {/* <ClipTest /> */}
    </div>
  );
};
