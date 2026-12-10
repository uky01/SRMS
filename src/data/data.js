import { href } from "react-router-dom"

// -- footer navigation data
const footerCols = [
   { key:'001',
     title:'Company',
     links: [
      {label:'Company', href:'#01'},
      {label:'About Jolibee', href:'#02'},
      {label:'Careers', href:'#03'}
     ]
   },
   { key:'002',
     title:'Helpful Links',
     links: [
      {label:'FAQ', href:'#04'},
      {label:'Contact Us', href:'#05'},
      {label:'Jolibee Delivery', href:'#06'}
     ]
   },
   { key:'003',
     title:'Popular Searchs',
     links: [
      {label:'Jolibee Coupons & Deals', href:'#07'},
      {label:'Jolibee Rewards', href:'#08'},
      {label:'Jolibee App', href:'#09'}
     ]
   }
  ]
//数组元素是js object ， 每个js object 有2个key:value pairs, 第二个links 又是一个数组，数组里面是3个js objects
//{} 一个花括号 就是一个 js object => 一个column 就是一个js object ，<b>标题</b>
//规律：数组[index].对象属性[index].对象属性

// export default footerCols
//具名导出， 导入 import {footerCols} from 'path'，我把具名导出的export 命令切换到上面
// export {footerCols }


//a10 菜单选项 - 5个不同产品
const menuCols=[
  {key:'001',
   picSrc:'/slices/06_menu/S19_menu-chickenjoy-fried-chicken.png',
   title:'Chickenjoy',
   href:'#071'
   },
  {key:'002',
   picSrc:'/slices/06_menu/S26_menu-jolly-spaghetti.png',
   title:'Jolly Spaghetti', href:'#072'
   },
  {key:'003',
   picSrc:'/slices/06_menu/S18_menu-chicken-nuggets.png',
   title:'Chicken Nuggets', href:'#073'
   },
  {key:'004',
   picSrc:'/slices/06_menu/S20_menu-chicken-sandwiches.png',
   title:'Chicken Sandwich', href:'#074'
  },
   {key:'005',
   picSrc:'/slices/06_menu/S27_menu-palabok-fiesta.png',
   title:'Palabok Fiesta', href:'#075'
   },

]

const adminNav =[
  { id:1,
    lable:'Overview',
    links:
    [
      {title:'Homepage',href:''},
      {title:'Menu Management',href:''},
      {title:'Store Management',href:''},
      {title:'couple',href:''}
    ]
  },
  { id:2,
    lable:'System',
    links:
    [
      {title:'',href:''}
    ]
  },
  { id:3,
    lable:'',
    links:
    [
      {title:'',href:''}
    ]
  }
]

export {adminNav,menuCols,footerCols}