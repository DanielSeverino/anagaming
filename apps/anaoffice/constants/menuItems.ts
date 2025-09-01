export const menuItems = [
  { title: 'Home', icon: 'heroicons-outline:home', link: '/app' },
  {
    title: 'Cadastros',
    icon: 'heroicons-outline:folder',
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