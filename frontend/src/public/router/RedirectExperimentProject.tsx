import { Navigate, useParams } from "react-router-dom";

/** /experiment/project/:id from the V2 development period → /project/:id */
export default function RedirectExperimentProject() {
  const { id } = useParams<{ id: string }>();
  return <Navigate to={`/project/${id ?? ""}`} replace />;
}
