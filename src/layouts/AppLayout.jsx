import { Navigate, Outlet } from 'react-router-dom'
import { connect } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import Topnav from '@Containers/navs/Topnav'
import Footer from '@Containers/navs/Footer'
import Sidebar from '@Containers/navs/Sidebar'
import HelpButton from '@Components/help/HelpButton'
import NoAccess from '@Components/noAccess/NoAccess'
import { canOpenScreen } from '@Helpers/screenAccess'
import useIdleLogout from '@Hooks/useIdleLogout'
import { mustChangePassword, mustEnrollTwoFactor } from '@Helpers/sessionRules'

const AppLayout = ({ containerClassnames, children }) => {

  const currentUser = JSON.parse(localStorage.getItem('mw_current_user'));
  const { pathname, search } = useLocation();
  useIdleLogout();
  if (!currentUser) {
    return <Navigate to='/login' />
  }
  if (mustChangePassword(currentUser)) {
    return <Navigate to='/changePassword' />
  }
  if (mustEnrollTwoFactor(currentUser)) {
    return <Navigate to='/twoFactor' />
  }
  const allowed = canOpenScreen(pathname);
  const lastPath = pathname + search;
  localStorage.setItem('mw_last_path', lastPath);

  return (
    <div id="app-container" className={containerClassnames}>
      <Topnav />
      <Sidebar />
      <main>
        <div className="container-fluid">{!allowed ? <NoAccess /> : children ? children : <Outlet />}</div>
      </main>
      {allowed && <HelpButton />}
      <Footer />
    </div>
  )
}

const mapStateToProps = ({ menu }) => {
  const { containerClassnames } = menu;
  return { containerClassnames };
};
const mapActionToProps = {};

const withRouter = (Component) => {
  const ComponentWithRouterProp = (props) => {
    const location = useLocation();
    const navigate = useNavigate();
    const params = useParams();
    return (
      <Component
        {...props}
        location={location}
        params={params}
        navigate={navigate}
      />
    );
  }
  return ComponentWithRouterProp;
}

export default withRouter(
  connect(mapStateToProps, mapActionToProps)(AppLayout)
);