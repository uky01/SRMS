import React from 'react'

export default function A08() {
  return (
    <div className="row text-white" id="A08" style={{ backgroundColor: '#C92B39' }}>
        <div className="col"></div>
          <div className="col-6  d-flex align-items-center">
            <div className='row '>
              <div className='col-5'>
                <p>party with Jollibee</p>
                <h3>Jollibee Catering</h3>
                <p>Make your next event unforgettable with Jollibee Catering. From birthdays to corporate events, we have the perfect menu to satisfy every craving.</p>
                <button className="btn btn-danger">Learn More</button>
              </div>
              <div className='col-7'>
                <img className="img-fluid" src="../public/slices/04_catering/S14_catering-party-spread.png"  style={{maxWidth:'100%', maxHeight:'100%'}}/>
              </div>
            </div>
          </div>
          <div className="col"></div>
      </div>
  )
}
