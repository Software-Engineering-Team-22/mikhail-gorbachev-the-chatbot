import { uid } from '../utils'

const at = (daysAgo, hour, minute) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, minute, 0, 0)
  return d.toISOString()
}

const u = (text) => ({ id: uid(), role: 'user', text })
const a = (text) => ({ id: uid(), role: 'ai', text })

// Each conversation has a different number of messages and sentences so they feel distinct.
export function seedConversations() {
  return [
    {
      id: 'berlin-wall',
      title: 'the fall of the berlin wall',
      updatedAt: at(0, 9, 41),
      messages: [
        u('Lorem ipsum dolor sit amet, consectetur adipiscing elit.'),
        a('Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam.'),
        u('Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse?'),
        a('Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.'),
      ],
    },
    {
      id: 'nuclear-meltdown',
      title: 'the nuclear meltdown',
      updatedAt: at(0, 8, 15),
      messages: [
        u('Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam?'),
        a('Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus. Omnis voluptas assumenda est, omnis dolor repellendus. Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet.'),
        u('Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est?'),
        a('Itaque earum rerum hic tenetur a sapiente delectus. Ut aut reiciendis voluptatibus maiores alias consequatur.'),
        u('At vero eos et accusamus et iusto odio dignissimos ducimus.'),
        a('Et harum quidem rerum facilis est et expedita distinctio. Nam libero tempore, cum soluta nobis est eligendi optio. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet. Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur.'),
      ],
    },
    {
      id: 'perestroika',
      title: 'Perestroika',
      updatedAt: at(1, 16, 30),
      messages: [
        u('Sed ut perspiciatis unde omnis iste natus error sit?'),
        a('Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet, consectetur, adipisci velit.'),
        u('Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur?'),
        a('Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae consequatur. Vel illum qui dolorem eum fugiat quo voluptas nulla pariatur.'),
        u('At vero eos et accusamus?'),
        a('Itaque earum rerum hic tenetur a sapiente delectus.'),
        u('Temporibus autem quibusdam et aut officiis debitis aut rerum necessitatibus saepe eveniet ut et voluptates repudiandae sint.'),
        a('Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus. Omnis voluptas assumenda est, omnis dolor repellendus. Et harum quidem rerum facilis est et expedita distinctio.'),
      ],
    },
    {
      id: 'glasnost',
      title: 'Glasnost',
      updatedAt: at(10, 11, 20),
      messages: [
        u('Nemo enim ipsam voluptatem quia voluptas sit aspernatur?'),
        a('Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur. Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse. Neque porro quisquam est.'),
        u('Et harum quidem rerum facilis est et expedita distinctio, nam libero tempore?'),
        a('Sed ut perspiciatis unde omnis iste natus error sit voluptatem.'),
      ],
    },
  ]
}
