import axios from 'axios'
import { Toast } from 'vant'
import router from '@/router'

// create an axios instance
const service = axios.create({
  // baseURL: process.env.VUE_APP_BASE_API, // url = base url + request url
  // baseURL: 'https://mob.hexntc.com',
  baseURL: 'https://expert.sjtu.edu.cn',
  // withCredentials: true, // send cookies when cross-domain requests
  timeout: 5000 // request timeout
})

function isPlainObject (val) {
  return Object.prototype.toString.call(val) === '[object Object]'
}

// 防止多个请求同时 401 时重复提示/跳转
let redirectingToLogin = false

function handleUnauthorized (msg) {
  if (redirectingToLogin) return
  redirectingToLogin = true
  // 清理本系统会话，避免复用失效身份
  sessionStorage.clear()
  Toast.fail({
    message: msg || '登录已失效或无访问权限，请重新登录或联系管理员',
    duration: 2000
  })
  const current = router.currentRoute
  if (!current || current.path !== '/login') {
    router.replace('/login').catch(() => {})
  }
  setTimeout(() => { redirectingToLogin = false }, 2000)
}

// request interceptor
service.interceptors.request.use(
  config => {
    const uid = sessionStorage.getItem('uid')
    const token = sessionStorage.getItem('token')
    // 专家令牌原文放在 Authorization 中，由服务端确定身份
    if (token) {
      config.headers['Authorization'] = token
    }
    if (uid) {
      config.headers['uid'] = uid
      // 兼容旧接口：仅在请求体为普通对象时附加 uid（服务端不以此作为身份依据）
      if (isPlainObject(config.data)) {
        config.data.uid = Number(uid)
      }
    }
    return config
  },
  error => Promise.reject(error)
)

// response interceptor
service.interceptors.response.use(
  response => {
    const res = response.data
    // HTTP 200 不等于业务成功，必须判断业务 code
    if (!res || res.code !== 0) {
      const msg = (res && res.msg) || '操作失败，请稍后重试'
      Toast.fail({
        message: msg,
        duration: 1.5 * 1000
      })
      return Promise.reject(new Error(msg))
    }
    return res
  },
  error => {
    const status = error.response && error.response.status
    if (status === 401) {
      handleUnauthorized()
      const err = new Error('登录已失效或无访问权限')
      err.isAuthError = true
      return Promise.reject(err)
    }
    let message = '网络异常，请稍后重试'
    if (error.code === 'ECONNABORTED') {
      message = '请求超时，请稍后重试'
    } else if (status === 403) {
      message = '访问被拒绝'
    } else if (status) {
      message = '服务异常，请稍后重试'
    }
    Toast.fail({
      message,
      duration: 1.5 * 1000
    })
    return Promise.reject(new Error(message))
  }
)

export default service
