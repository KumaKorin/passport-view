export type ProfileRole = 'MEMBER' | 'MODERATOR' | 'STAFF' | 'OWNER'

export const profileTextMap = {
    status: {
        normal: '正常',
        suspended: '暂挂',
        banned: '封禁'
    },
    role: {
        MEMBER: '成员',
        MODERATOR: '版主',
        STAFF: '工作人员',
        OWNER: 'OWNER'
    }
}
