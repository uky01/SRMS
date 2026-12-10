// import React from 'react'

export default function FootColumn({title, links}) {
  return (
    <div className="col-4">
    <p><b>{title}</b></p>
   

        {links.map(({ label, href }) => (
            <p key={href}><a href={href}>{label}</a></p>
          ))
        }
    </div>
  )
}

  //黄色的（） 是map 方法的括号，里面的参数 是一个回调函数