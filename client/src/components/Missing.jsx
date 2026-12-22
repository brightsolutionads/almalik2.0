import React from 'react'
import error from '../assets/error404.png'
import { Link } from 'react-router-dom'
const Missing = () => {
  return (
    <div className='min-h-full 2xl:min-h-screen container mx-auto py-20'>
        <div className='flex flex-col  items-center'>
            <img src={error} alt="Error404" className='w-auto lg:h-72 xl:h-96 p-3'/>
            <Link to='/'>
                <button className="btn-primary max-w-none">Back to Home</button>
            </Link>
        </div>
    </div>
  )
}

export default Missing