import dashboard from '@/assets/Icons/dashboard-line.png'
import clients from '@/assets/Icons/team-line.png' 
import add from '@/assets/Icons/add-box-line.png'
import settings from '@/assets/Icons/settings-4-line.png'
import menu from '@/assets/Icons/menu-2-line.png'

export const icons = {
    dashboard,
    clients,
    add,
    settings,
    menu
}  as const

export type IconKey = keyof typeof icons;
