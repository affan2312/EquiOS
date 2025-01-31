import { PrivateRoute, PublicRoute } from "../../utils/helper/routeFunction";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Auth from "../Auth";

export default function MainLayout() {
    return (
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Auth />} />
                </Routes>
            </BrowserRouter>
    )
}
