
import React from 'react'
import { menuCols } from '../data/data'

export default function Menu() {
  return (
   // 1. 外层用 container 居中，py-5 增加上下留白
    <div className="container py-5 col-6 offset-3">
      
      {/* 2. 关键点：row 包裹所有卡片，g-4 控制卡片之间的间距 */}
      <div className="row g-4">
        
        {/* 3. 将 map 写在这里，让每个 item 成为 row 里面的直接子元素 */}
        {menuCols.map(col => {
          return (
            // 4. 这里是核心：col-12 (手机占满整行), col-md-4 (电脑/平板占 1/3，即一行3个)
            <div className="col-12 col-md-4" key={col.key}>
              
              {/* 卡片内容区 */}
              <div className='text-center p-4 h-100'>
                <img 
                  className="img-fluid mb-3" 
                  src={col.picSrc} 
                  style={{ width: '150px', objectFit: 'contain' }} 
                  alt={col.title}
                />
                <p className="mb-0">
                  <a href={col.href} className="text-decoration-none">{col.title}</a>
                </p>
              </div>

            </div>
          )
        })}

      </div>
    </div>
  )
}
