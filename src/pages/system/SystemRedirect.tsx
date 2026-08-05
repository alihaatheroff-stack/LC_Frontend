import { Navigate, useLocation } from "react-router-dom";

/**
 * /v1system → shared /v1welcome landing for guests & signed-in users.
 * Query params (e.g. ?step=past) are preserved.
 */
const SystemRedirect = () => {
  const { search } = useLocation();
  return <Navigate to={`/v1welcome${search || ""}`} replace />;
};

export default SystemRedirect;
