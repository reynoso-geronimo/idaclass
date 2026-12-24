"use client";

import {
  ColumnDef,
  SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { DataTableViewOptions } from "./data-table-view-options";
import { Button } from "@/components/ui/button";
import Link from "next/link";


export function DataTable({
  columns,
  data,
}) {
  const [sorting, setSorting] = useState([]);
  const [rowSelection, setRowSelection] = useState({});

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    onRowSelectionChange: setRowSelection,
    state: {
      sorting,
      rowSelection,
    },
  });
   //get full client-side selected rows
   /* table.getSelectedRowModel().rows.map(row => {
     console.log(row.original);
    }) */
  return (
    // Tapa estos datos personales en las grabaciones de pantalla de Hotjar y Clarity, que GTM carga en todo el sitio.
    <main className="px-8 mx-auto" data-hj-suppress data-clarity-mask="true">
     <div className="flex gap-2 my-2">
    {/*  <Button variant="outline" size="sm" className="ml-auto h-8 flex">
        Get Share Link
      </Button> */}
      <DataTableViewOptions table={table} />

      <Button variant="link"><Link href="/backoffice">USUARIOS</Link> </Button>
      <Button variant="link"><Link href="/backoffice/sales">VENTAS</Link> </Button>
      <Button variant="link"><Link href="/backoffice/pedidos">PEDIDOS</Link> </Button>
      <Button variant="link"><Link href="/backoffice/campaign">CAMPAÑA</Link> </Button>
      <Button variant="link"><Link href="/backoffice/registros-evento">REGISTROS EVENTO</Link> </Button>

     </div>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map(header => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  Sin Resultado
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {/* <div className="flex-1 text-sm text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div> */}
    </main>
  );
}
