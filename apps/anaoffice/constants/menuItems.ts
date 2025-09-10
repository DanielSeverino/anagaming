export const menuItems = [
  { title: 'Home', icon: 'heroicons-outline:home', link: '/app' },
  {
    title: 'Sport',
    icon: 'heroicons-outline:globe-alt',
    child: [
      { childtitle: 'Usuários', childlink: '/app/users' },
      {
        childtitle: 'Configurações',
        multi_menu: [
          { multiTitle: 'Perfis', multiLink: '/app/settings/roles' },
          { multiTitle: 'Permissões', multiLink: '/app/settings/permissions' },
        ],
      },
    ],
  },
  {
    title: 'Eventos',
    icon: 'heroicons-outline:ticket',
    child: [
      { childtitle: 'Usuários', childlink: '/app/eventos' },
      {
        childtitle: 'Configurações',
        multi_menu: [
          { multiTitle: 'Perfis', multiLink: '/app/settings/roles' },
          { multiTitle: 'Permissões', multiLink: '/app/settings/permissions' },
        ],
      },
    ],
  },
  {
    title: 'Atendimento',
    icon: 'heroicons-outline:phone-arrow-down-left',
    child: [
      { childtitle: 'Usuários', childlink: '/app/users' },
      {
        childtitle: 'Configurações',
        multi_menu: [
          { multiTitle: 'Perfis', multiLink: '/app/settings/roles' },
          { multiTitle: 'Permissões', multiLink: '/app/settings/permissions' },
        ],
      },
    ],
  },
  {
    title: 'Gestão de Usuários',
    icon: 'heroicons-outline:user-circle',
    child: [
      { childtitle: 'Usuários', childlink: '/app/users' },
      { childtitle: 'Permissões', childlink: '/app/permissoes' },
      {
        childtitle: 'Configurações',
        multi_menu: [
          { multiTitle: 'Perfis', multiLink: '/app/settings/roles' },
          { multiTitle: 'Permissões', multiLink: '/app/settings/permissions' },
        ],
      },
    ],
  },
  {
    title: 'Financeiro',
    icon: 'heroicons-outline:banknotes',
    child: [
      { childtitle: 'Usuários', childlink: '/app/users' },
      {
        childtitle: 'Configurações',
        multi_menu: [
          { multiTitle: 'Perfis', multiLink: '/app/settings/roles' },
          { multiTitle: 'Permissões', multiLink: '/app/settings/permissions' },
        ],
      },
    ],
  },
]