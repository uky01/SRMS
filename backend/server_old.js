//v6 以上版本 用import
import express from 'express'
//安装好express-session 后引入
import session from 'express-session'
// import mysqlSession from 'express-mysql-session'
// const MySQLStore = mysqlSession(session)
// const sessionStpre = new MySQLStore(sessionStoreOptions)
//上述配置全部放在了db.js中，直接导入即可
import { sessionStore } from './config/db.js'
import pool from  './config/db.js'

const app = express();
const PORT = 8000;




import cors from 'cors'
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));

app.use(session({
    key: "uid",
    secret: "crypto.randomBytes(64).toString('hex')",
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, secure: false, sameSite: "lax", maxAge: 1000 * 60 * 60 }
}));

// key: specifies the name of the session cookie.
// secret: is used to sign the session cookie. Replace the example with a long, random secret.
// store: tells Express to save session data in MySQL.
// resave: false avoids saving a session again when it has not changed.
// saveUninitialized: false avoids creating sessions for visitors who have not established a session.
// httpOnly: true prevents browser JavaScript from reading the session cookie.
// secure: false is used for local HTTP development. Production applications should use HTTPS and a secure cookie.
// sameSite: "lax" controls when the browser sends the cookie in cross-site situations.
// maxAge sets the cookie lifetime to one hour in this example.

app.use(express.json());

//test get request when we hit the root route
app.get('/',(req,res)=>{
  res.send('hello express')

});

app.post('/api/admin/login',async(req,res)=>{
  // res.send('admin login')
 try{ 
  const { username, password } = req.body;
  const [row] = await pool.query('SELECT * FROM users WHERE username = ? AND password=?', [username,password]);
  const user = row[0]
  
   // 1. 基础参数校验
  // if (!username || !password) {
  //   return res.status(400).json({
  //     success: false,
  //     message: '用户名和密码不能为空'
     
  //   });
  //   }
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
            return res.status(401).json({ message: "Invalid email or password" });
        }

        req.session.user = { userId: user };

        res.json({ message: "Signin successful", user: req.session.user });
    } catch (error) {
        res.status(500).json({ message: "Signin failed", error: error.message });
    }
  }

  // 2. 验证用户名和密码
  // if (username !== ADMIN_USERNAME || password !== ADMIN_PASSWORD) {
  //   return res.status(401).json({
  //     success: false,
  //     message: '用户名或密码错误'
  //   });
  // }

  // 3. 验证通过 —— 可以返回 token（推荐）或者直接标记成功
  // 简单方案：返回成功标识，前端跳转 dashboard
  return res.json({
    success: true,
    message: '登录成功',
    // 生产环境建议返回 JWT，而不是明文用户信息
    // token: jwt.sign({ username, role: 'admin' }, SECRET, { expiresIn: '2h' })
  });
})

//build a server and setup a port: listen => server is running
app.listen(PORT,()=>
  {
  console.log(`express server is running on port ${PORT}!`)
  }
)

