export type ProfileRole = 'member' | 'moderator' | 'admin' | 'super_admin'

export const profileTextMap = {
    status: {
        normal: '正常',
        suspended: '暂挂',
        banned: '封禁'
    },
    role: {
        member: '成员',
        moderator: '版主',
        admin: '管理员',
        super_admin: '超级管理员'
    }
}
