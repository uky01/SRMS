import React from 'react'
import { Link } from 'react-router-dom'

export default function Productstar() {
  return (
     <div className="row" id="A04" >
         <div className="col "></div>
          <div className="col-6 ">
          <div className='row py-5'>
            <div className='col-6 d-flex flex-column justify-content-center align-items-start'>
            <img className="img-fluid" src="../public/slices/01_hero/S09_hero-mascot-badge.png"/>
              <p className="text-danger">Limited Time Only</p>
              <p>honey Garlic</p>
              <p>Fried Chicken</p>
              <div className="d-flex gap-3 mt-3">
                <Link to="/menu" className="btn btn-danger">Order Now</Link>
                <button className="btn btn-danger">Learn More</button>
              </div>
            </div>
            <div className='col-auto d-flex justify-content-center align-items-center'>
              <img className="img-fluid" src="../public/slices/01_hero/S10_hero-bucket-honey-garlic.png" />
            </div>
          </div>

          </div>
          <div className="col"></div>
 </div>


  )
}
