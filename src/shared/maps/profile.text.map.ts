export type ProfileRole = 'member' | 'moderator' | 'staff' | 'owner'
export type ProfileStatus = 'active' | 'inactive' | 'suspended' | 'banned'

export const normalizeRole = (role: string | undefined): ProfileRole => {
    if (!role) return 'member'
    const lower = role.toLowerCase()
    if (lower === 'mod') return 'moderator'
    if (lower === 'member' || lower === 'moderator' || lower === 'staff' || lower === 'owner') {
        return lower
    }
    return 'member'
}

export const normalizeProfileRole = normalizeRole

export const normalizeProfileStatus = (status?: string): ProfileStatus => {
    if (!status) return 'active'
    const lower = status.toLowerCase()
    if (lower === 'normal') return 'active'
    if (lower === 'active' || lower === 'inactive' || lower === 'suspended' || lower === 'banned') {
        return lower
    }
    return 'active'
}

export const profileTextMap = {
    status: {
        active: '正常',
        inactive: '未激活',
        suspended: '暂挂',
        banned: '封禁'
    },
    role: {
        member: '成员',
        moderator: '版主',
        staff: '工作人员',
        owner: 'OWNER'
    }
} as const
