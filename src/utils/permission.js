import router from '@/router'
import store from '@/store'
import { Notify } from 'vant'
import { getToken } from '@/utils/auth' // get token from cookie
import getPageTitle from '@/utils/get-page-title'

const whiteList = ['/login', '/register'] // 白名单列表

// 每次加载/刷新页面都清空本系统会话，强制重新登录：
// 修改密码、确认承诺书后的状态只在登录接口返回，刷新后沿用旧值会反复弹窗，
// 因此刷新即退出。统一身份认证回跳是在页面加载后由 Login.vue 用 code 换取会话，不受影响。
sessionStorage.clear()

router.beforeEach(async (to, from, next) => {
  // 设置页面标题
  document.title = getPageTitle(to.meta.title)

  // determine whether the user has logged in
  // const hasToken = getToken()
  const hasToken = sessionStorage.getItem("uid")
  const date = sessionStorage.getItem("date")
  const token = sessionStorage.getItem("token")
  if (!hasToken || !date || !token) {
    if(to.path.indexOf('login') === -1){
      next(`/login`)
        // window.location.href= `${window.location.protocol}//${window.location.host}/#/login`
        // window.location.href= `https://expert.sjtu.edu.cn/jdexpert/admin/index.html#/login`
        // window.location.href= `https://mob.hexntc.com/jdexpert/admin/index.html#/login`
        
        // next()
    }else{
        next()
    }
  }else{
    next()
  }
})
