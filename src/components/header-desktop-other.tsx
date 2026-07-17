import { FiArrowLeft, } from "react-icons/fi";
import { Link } from "react-router-dom";

export function HeaderProfile() {
  return (
    <header className="flex md:fixed flex-col top-0 left-0 z-50 w-full">
      <div className="flex items-center justify-between gap-5 w-full px-4 md:pl-68">
        <div className="flex items-center gap-5">
          <Link className="no-underline text-white hover:text-gray-700" to="/">
            <FiArrowLeft size={24} />
          </Link>
          <div>
            <h4 className="m-0">name</h4>
            <p className="text-gray-600 m-0">1 post</p>
          </div>
        </div>
        {/* <FiSearch size={24} /> */}
      </div>
    </header>
  );
}
