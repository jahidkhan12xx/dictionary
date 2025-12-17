
import Lottie from "lottie-react";
import error from "../../assets/error.json"
import { Link } from "react-router";

const NotFound = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Lottie
        loop
        play
        animationData={error}
        style={{ width: 300, height: 300 }}
      />
      <p className="text-xl mt-2 text-gray-600 font-bold">Oops! Page not found.</p>
      <button className="mt-4 btn btn-primary"><Link to={"/"} > Get Back To Home</Link></button>
    </div>
  )
}

export default NotFound