/* eslint-disable react-refresh/only-export-components */
import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from 'react'

const RouterContext = createContext(null)

function getCurrentLocation() {
  return {
    pathname: window.location.pathname || '/',
    search: window.location.search || '',
    hash: window.location.hash || ''
  }
}

export function BrowserRouter({ children }) {
  const [location, setLocation] = useState(() => getCurrentLocation())

  useEffect(() => {
    const handlePopState = () => {
      setLocation(getCurrentLocation())
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to, options = {}) => {
    const target = typeof to === 'string' ? to : to?.pathname || '/'
    if (options.replace) {
      window.history.replaceState({}, '', target)
    } else {
      window.history.pushState({}, '', target)
    }
    setLocation(getCurrentLocation())
    if (options.focus === true) {
      window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
  }, [])

  const value = useMemo(() => ({ location, navigate }), [location, navigate])

  return <RouterContext.Provider value={value}>{children}</RouterContext.Provider>
}

function matchPath(path, pathname) {
  if (!path) return false
  if (path === '*') return true
  if (path === '/') return pathname === '/'
  const normalised = path.endsWith('/') && path !== '/' ? path.slice(0, -1) : path
  const current = pathname.endsWith('/') && pathname !== '/' ? pathname.slice(0, -1) : pathname
  return normalised === current
}

export function Routes({ children }) {
  const { location } = useRouterContext()
  let element = null

  Children.forEach(children, (child) => {
    if (element || !child) return
    const { path, element: childElement, index } = child.props || {}
    if (index && location.pathname === '/') {
      element = childElement
      return
    }
    if (matchPath(path, location.pathname)) {
      element = childElement
    }
  })

  return element
}

export function Route() {
  return null
}

export function Link({ to, replace = false, onClick, className, children, target, ...rest }) {
  const { navigate } = useRouterContext()

  const handleClick = (event) => {
    onClick?.(event)
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      (target && target !== '_self') ||
      event.metaKey ||
      event.altKey ||
      event.ctrlKey ||
      event.shiftKey
    ) {
      return
    }
    event.preventDefault()
    navigate(to, { replace })
  }

  return (
    <a href={typeof to === 'string' ? to : to?.pathname || '/'} className={className} target={target} onClick={handleClick} {...rest}>
      {children}
    </a>
  )
}

export function NavLink({ to, className, activeClassName = '', children, ...rest }) {
  const { location } = useRouterContext()
  const href = typeof to === 'string' ? to : to?.pathname || '/'
  const isActive = matchPath(href, location.pathname)
  const computedClassName =
    typeof className === 'function'
      ? className({ isActive })
      : [className, isActive ? activeClassName : null]
          .filter(Boolean)
          .join(' ')

  return (
    <Link to={to} className={computedClassName} {...rest}>
      {typeof children === 'function' ? children({ isActive }) : children}
    </Link>
  )
}

export function useNavigate() {
  const { navigate } = useRouterContext()
  return navigate
}

export function useLocation() {
  const { location } = useRouterContext()
  return location
}

export function Outlet() {
  return null
}

function useRouterContext() {
  const context = useContext(RouterContext)
  if (!context) {
    throw new Error('Router components must be used within a <BrowserRouter>')
  }
  return context
}
