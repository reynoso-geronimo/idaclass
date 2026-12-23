import React from 'react'
import { DataTable } from './data-table'
import { columns } from './columns';
import { getUsuarios } from './consultas';

const page =async () => {
  const users = await getUsuarios()
  return (
    <main className='container'>
    
       <DataTable columns={columns} data={users}/>
      </main>
  )
}

export default page