import { ColumnDef } from '@tanstack/react-table';


export interface TableTestData {
  name: string;
  age: number;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  department: string;
  position: string;
  salary: number;
  hireDate: string;
}

export const TEST_TABLE_DATA: TableTestData[] = Array.from({ length: 100 }).map((_, index) => ({
  name: `John Doe ${index}`,
  age: 30,
  email: `john.doe${index}@example.com`,
  phone: `1234567890${index}`,
  address: `123 Main St, Anytown, USA ${index}`,
  city: 'Anytown',
  country: 'USA',
  department: 'Engineering',
  position: 'Developer',
  salary: 100000,
  hireDate: new Date().toISOString(),
}));

export const TEST_TABLE_COLUMNS: ColumnDef<TableTestData>[] = [
  {
    id: 'name',
    accessorKey: 'name',
    header: 'Name',
  },
  {
    id: 'age',
    accessorKey: 'age',
    header: 'Age',
  },
  {
    id: 'email',
    accessorKey: 'email',
    header: 'Email',
  },
  {
    id: 'phone',
    accessorKey: 'phone',
    header: 'Phone',
  },
  {
    id: 'address',
    accessorKey: 'address',
    header: 'Address',
  },
  {
    id: 'city',
    accessorKey: 'city',
    header: 'City',
  },
  {
    id: 'country',
    accessorKey: 'country',
    header: 'Country',
  },
  {
    id: 'department',
    accessorKey: 'department',
    header: 'Department',
  },
  {
    id: 'position',
    accessorKey: 'position',
    header: 'Position',
  },
  {
    id: 'salary',
    accessorKey: 'salary',
    header: 'Salary',
  },
  {
    id: 'hireDate',
    accessorKey: 'hireDate',
    header: 'Hire Date',
    size: 250,
  },
];
