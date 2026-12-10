import React from 'react'

export default function A12() {
  return (
     <div className="row" id="A12" style={{ maxHeight: '100%', backgroundColor: '#F1F9FC' }}>
          <div className='col'/>
          <div className='col-6 '>
            <div className='row'>
              <div className='col text-center py-5'>
                <img className="img-fluid" src="/public/slices/08_cards/S34_card-fundraising.png" />
                <p><b>Fundraise with Jollibee</b></p>
                <p>We donate 20% of the day's sales to your organization, making evry bite count towards your goals</p>
                <button className="btn btn-danger">Learn More</button>
              </div>
              <div className='col text-center py-5'>
                  <img className="img-fluid" src="/public/slices/08_cards/S33_card-digital-gift.png" />
                  <p><b>Digital Gift Cards</b></p>
                  <p>Give the gift of convenience and deliciousness - a perfect blend for any occasion</p>
                  <button className="btn btn-danger">Learn More</button>
              </div>
            </div>
          </div>
          <div className='col'/>
       </div>
  )
}