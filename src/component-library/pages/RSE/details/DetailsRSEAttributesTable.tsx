import React, { useRef, useState } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { RegularTable } from '@/component-library/features/table/RegularTable/RegularTable';
import { RSEAttribute } from '@/lib/core/entity/rucio';
import { DefaultTextFilterParams } from '@/component-library/features/utils/filter-parameters';
import { AttributeCell } from '@/component-library/features/table/cells/AttributeCell';
import { ActionCell } from '@/component-library/features/table/cells/ActionCell';
import { ICellRendererParams } from 'ag-grid-community';

type DetailsRSEAttributesTableProps = {
    attributes: RSEAttribute[];
    isAdmin: boolean;
    onDelete?: (attribute: RSEAttribute) => void;
    busy?: boolean;
};

export const DetailsRSEAttributesTable = ({ attributes, isAdmin, onDelete, busy = false }: DetailsRSEAttributesTableProps) => {
    const tableRef = useRef<AgGridReact<RSEAttribute>>(null);
    const onDeleteRef = useRef(onDelete);
    onDeleteRef.current = onDelete;

    const [columnDefs] = useState([
        {
            headerName: 'Key',
            field: 'key',
            flex: 1,
            pinned: 'left' as const,
            sortable: true,
            filter: true,
            filterParams: DefaultTextFilterParams,
        },
        {
            headerName: 'Value',
            field: 'value',
            cellRenderer: AttributeCell,
            flex: 1,
            filter: true,
            filterParams: DefaultTextFilterParams,
        },
        ...(isAdmin
            ? [
                  {
                      header: '',
                      colId: 'actions',
                      width: 100,
                      flex: 0,
                      filter: false,
                      sortable: false,
                      cellRenderer: (params: ICellRendererParams<RSEAttribute>) => (
                          <ActionCell
                              actions={[
                                  {
                                      label: 'Delete',
                                      icon: 'delete',
                                      variant: 'error',
                                      onClick: () => params.data && onDeleteRef.current?.(params.data),
                                      disabled: busy,
                                  },
                              ]}
                          />
                      ),
                  },
              ]
            : []),
    ]);

    return <RegularTable columnDefs={columnDefs} tableRef={tableRef} rowData={attributes} />;
};
