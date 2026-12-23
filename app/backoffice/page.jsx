import React from 'react'
import { DataTable } from './data-table'
import { columns } from './columns';
import Ingreso from './ingreso';
import { getAcceso, getUsuarios } from '@/lib/backoffice';

const page =async () => {
  const { permitido, email } = await getAcceso()
  if (!permitido) return <Ingreso email={email}/>

  const users = await getUsuarios()
  return (
    <main className='container'>
    
       <DataTable columns={columns} data={users}/>
      </main>
  )
}

export default page