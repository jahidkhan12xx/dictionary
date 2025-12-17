import { createBrowserRouter } from "react-router";
import MainLayout from "./layout/MainLayout";
import Home from "./pages/Home/Home";
import About from "./pages/About/About";
import MyWords from "./pages/MyWords/MyWords";
import PdfViewer from "./pages/PdfViewer/PdfViewer";
import NotFound from "./components/NotFound/NotFound";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    errorElement: <NotFound />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/pdf-viewer",
        element: <PdfViewer />,
      },
      {
        path: "/about",
        element: <About />,
      },
      {
        path: "/my_words",
        element: <MyWords />,
      },
    ],
  },
]);
