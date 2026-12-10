import React from 'react'
import { Link } from 'react-router-dom'

export default function Orderbar() {
  return (
     <div className="row text-white" id="A03" style={{ height: '50px', backgroundColor: '#C92B39' }}>
          <div className="col"></div>
            <div className="col-6  d-flex align-items-center justify-content-center">
              <p className="mb-0 me-3 fs-6 fs-sm-5 fs-md-4 fs-lg-3">Choose a Location to Order</p>
              <Link to="/menu" className="btn btn-danger " style={{maxHeight:'48px'}}>Order Now</Link>
            </div>
            <div className="col"></div>
        </div>
  )
}
