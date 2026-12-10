import React from 'react'
import FooterColumn from './FootColumns'
import { footerCols } from '../data/data'

export default function Footer() {
  
  return (
    <>
    <div className="row" id="A14" style={{ height: '200px' }}>

          <div className="col-6 offset-3 py-5 px-10">
              <div className="row align-items-center">
                  <div className="col-img col">
                    <img className="img-fluid" src="../public/slices/10_footer/S38_logo-jollibee-footer.png" />
                  </div>
                   {/* col  */}
                   <div className="col-10">
                       <div className="row">
                    {
                      footerCols.map((col)=>
                      {
                        return(<FooterColumn key={col.key} title={col.title} links={col.links}/>)
                      })
                    }
                    </div>
                  </div>
              </div>
          </div>
    </div>
    </>
  )
}

