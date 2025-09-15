import { CSSProperties } from 'react';
import { Column } from '@tanstack/react-table';


export function getSizeStyles(column: Column<any, any>): CSSProperties {
  const size = column.getSize();

  return {
    width: size,
    minWidth: size,
    maxWidth: size,
  };
}
