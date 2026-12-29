import {Link} from "react-router-dom";
import defaultAvatar from "../assets/default-profile-picture.png"
import dashboardIcon from "../assets/sidebar-icons/dashboard.png";
import dashboardActiveIcon from "../assets/sidebar-icons/dashboard-active.png";
import routinesIcon from "../assets/sidebar-icons/routines.png";
import routinesActiveIcon from "../assets/sidebar-icons/routines-active.png";
import profileIcon from "../assets/sidebar-icons/profile.png";
import profileActiveIcon from "../assets/sidebar-icons/profile-active.png";
import settingsIcon from "../assets/sidebar-icons/settings.png";
import settingsActiveIcon from "../assets/sidebar-icons/settings-active.png";
import strainLogo from "../assets/sidebar-icons/strain-logo.png";
import {userImageUrl} from "../constants/axios.tsx";
import {useUser} from "./UserProvider.tsx";

const sidebarIcons: Record<string, { normal: string; active: string }> = {
    dashboard: {normal: dashboardIcon, active: dashboardActiveIcon},
    routines: {normal: routinesIcon, active: routinesActiveIcon},
    profile: {normal: profileIcon, active: profileActiveIcon},
    settings: {normal: settingsIcon, active: settingsActiveIcon},
};

function Item({pathName} : {pathName: string}){
    const currentURI: string = window.location.pathname;
    const isActive: boolean = currentURI === `/${pathName.toLowerCase()}`;
    const icons = sidebarIcons[pathName.toLowerCase()];

    const imageSrc: string = isActive ? icons.active : icons.normal;

    return (
        <>
            <li className="nav-item">
                <Link
                    to={'/' + pathName.toLowerCase()}
                    className={`nav-link d-flex align-items-center gap-1 text-white ${isActive ? 'active' : ''}`}
                >
                    <img
                        src={imageSrc}
                        alt={pathName}
                        width={20}
                        height={20}
                        className="me-1"
                    />
                    {pathName}
                </Link>
            </li>
        </>
    );
}

export default function Sidebar() {
    const {user} = useUser();
    const avatarPath = user?.avatarPath;
    const firstName = user?.firstName;
    return (
        <>
            <aside className="d-flex position-fixed flex-nowrap vh-100">
                <div
                    className="d-flex flex-column p-3"
                    style={{width: 256, backgroundColor: "#111313"}}
                >
                    <Link to="/dashboard">
                        <img src={strainLogo} alt="strain" width={150}/>
                    </Link>
                    <ul className="nav nav-pills flex-column mb-auto gap-2">
                        <Item
                            pathName="Dashboard"
                        />
                        <Item
                            pathName="Routines"
                        />
                        <Item
                            pathName="Profile"
                        />
                        <Item
                            pathName="Settings"
                        />
                    </ul>
                    <hr/>
                    <div className="dropdown">
                        <a
                            className="d-flex align-items-center text-white text-decoration-none dropdown-toggle"
                            data-bs-toggle="dropdown"
                            aria-expanded="false"
                        >
                            <img
                                alt="Profile picture"
                                width={32}
                                height={32}
                                className="rounded-circle me-2"
                                src={avatarPath ? userImageUrl(avatarPath) : defaultAvatar}
                            />
                            <span>{firstName}</span>
                        </a>
                        <ul
                            className="dropdown-menu dropdown-menu-dark text-small shadow"
                            style={{}}
                        >
                            <li>
                                <Link to="/profile" className="dropdown-item">
                                    Profile
                                </Link>
                            </li>
                            <li>
                                <hr className="dropdown-divider opacity-100"/>
                            </li>
                            <li>
                                <Link
                                    to="/logout"
                                    className="dropdown-item">
                                    Sign out
                                </Link>
                            </li>
                        </ul>
                    </div>
                </div>
            </aside>
            {/*placeholder for centering*/}
            <div style={{width: 256}}/>
        </>
    )
}