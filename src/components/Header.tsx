import { Search, Bell, Settings } from 'lucide-react';
import styles from './Header.module.css';

export default function Header() {
    return (
        <header className={styles.header}>
            <div className={styles.actions}>
                <div className={styles.searchBox}>
                    <Search className={styles.searchIcon} />
                    <input
                        type="text"
                        placeholder="Search roles, skills..."
                        className={styles.input}
                    />
                </div>

                <button className={styles.iconButton}>
                    <Bell size={20} />
                    <span className={styles.badge}></span>
                </button>

                <button className={styles.iconButton}>
                    <Settings size={20} />
                </button>

                <div className={styles.profile}>
                    <div className={styles.avatar}>HR</div>
                    <div className={styles.profileInfo}>
                        <span className={styles.profileName}>Admin User</span>
                        <span className={styles.profileRole}>Data Analyst</span>
                    </div>
                </div>
            </div>
        </header>
    );
}
