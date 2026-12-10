import React from 'react'
import { Link } from 'react-router-dom'
// import { routes } from '../routes'

export default function Advertise() {
  return (
    <div className="row " id="A01" style={{ height: '50px' , backgroundColor: '#EEBA40', whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
          <div className="col"/>
              <div className="col-6 text-center py-3" >
              <p className='mb-0 text-center' 
                style={{fontSize:'clamp(0.75rem, 1.5vw, 1.15rem)', lineHeight:'1.2'}}>
                New Member Exclusive Spend $10, get $5 off when you sign up for Jollibee Rewards! 
                <Link to="/signup" style={{ color: 'red' }}>
                  sign up Today
                </Link> 
      </p>
  
    </div>
                   
          <div className="col"></div>
        </div>
)
}
