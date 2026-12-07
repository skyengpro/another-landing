import type {Locale} from './site';

// The words of the product pages, in both languages. A page file holds layout only. Every claim here has a source, listed in the pull
// request that added it. A planned item carries the status `planned`, which the page shows as a visible label ("Planned", "Prévu"),
// and never a date.

export type Status = 'live' | 'alpha' | 'development' | 'planned';

export const statusLabels: Record<Locale, Record<Status, string>> = {
  en: {live: 'Live', alpha: 'Alpha', development: 'In development', planned: 'Planned'},
  fr: {live: 'Disponible', alpha: 'Alpha', development: 'En développement', planned: 'Prévu'},
};

export type Item = {title: string; body: string; status?: Status};
export type Section = {label: string; title: string; note: string; items: Item[]};
/** A card that leads to a deeper page: a doc, an API reference, a model list. */
export type Reading = {title: string; body: string; href: string};

export const productSlugs = ['another-app', 'cloud-agents', 'on-prem-models'] as const;
export type ProductSlug = (typeof productSlugs)[number];
export type ProductId = ProductSlug | 'gateway';
export const productIds: ProductId[] = ['another-app', 'gateway', 'cloud-agents', 'on-prem-models'];

/** The doc pages under `/docs`, besides the index. The page file, the sitemap and the footer read this list. */
export const docPaths = ['authentication', 'api/responses', 'api/messages', 'streaming'] as const;

export type Product = {
  /** The path without its locale. The gateway keeps its old address. */
  path: string;
  status: Status;
  name: string;
  tag: string;
  card: string;
  lead: string;
  description: string;
  sections: Section[];
  reading: Reading[];
  more?: {label: string; href: string};
};

export const products: Record<Locale, Record<ProductId, Product>> = {
  en: {
    'another-app': {
      path: '/products/another-app',
      status: 'alpha',
      name: 'The Another app',
      tag: 'In-house harness',
      card: 'Our own harness for working with models and agents, on desktop, web and mobile.',
      lead: 'The Another app is our own harness: the app that connects you, your tools and AI models. It runs on desktop, web and mobile. It is in alpha, so some parts are not in your app yet.',
      description: 'The Another app is our in-house harness for working with AI models and agents, on desktop, web and mobile. In alpha.',
      sections: [
        {label: 'What it is', title: 'A harness we build ourselves', note: 'A harness is the software that connects a model to a person, their tools and their files.', items: [
          {title: 'One codebase, three kinds of app', body: 'The app is written in Flutter, with a Rust core that holds the logic. One codebase builds the web app, the desktop apps and the phone apps.'},
          {title: 'Models only through our gateway', body: 'Every model call goes through the Another LLM Gateway. You get the same models and the same prices in the app as in your own tools.'},
          {title: 'Yours, not ours, to sign', body: 'Each device keeps a signing key in its secure keystore, and the key never leaves the device. In the browser the key is non-extractable.'},
        ]},
        {label: 'Who it is for', title: 'People who work with models and agents', note: 'The alpha is open to people willing to try an unfinished product.', items: [
          {title: 'People who want one place to work with AI', body: 'You sign in, see your balance, buy credit and read your usage in one app, on the device you have.'},
          {title: 'Developers who want the same models in their tools', body: 'The gateway behind the app is open to your own tools too. See the docs and the pricing page.'},
        ]},
        {label: 'How it works', title: 'Where the work runs', note: 'The place depends on the device.', items: [
          {title: 'On desktop, the agent runs on your device', body: 'The desktop app talks to an agent process that runs on your own machine.'},
          {title: 'On the web and the phone, the agent runs in the cloud', body: 'The web and phone apps talk to a cloud agent. We call it Kombi.'},
          {title: 'Your devices can share chats', body: 'Your own devices can share chat history, sealed so only your devices can read it. This part is in development.', status: 'development'},
        ]},
        {label: 'Status', title: 'What you can use today', note: 'The alpha grows week by week. The download page shows which builds are out.', items: [
          {title: 'The web app', body: 'Open it in your browser. There is nothing to install.', status: 'alpha'},
          {title: 'The desktop app', body: 'Builds for Windows, macOS and Linux. The download page links each build once its release is verified. The app updates itself from a signed feed.', status: 'alpha'},
          {title: 'Balance, credit and usage', body: 'See your balance, buy credit, and read your receipts and your usage.', status: 'alpha'},
          {title: 'Chat with an agent', body: 'Chat with an agent that answers for real, on the web and on the phone.', status: 'development'},
          {title: 'Phone apps', body: 'iOS and Android apps in the stores. Mobile downloads are coming soon.', status: 'development'},
          {title: 'A browser beside the chat', body: 'On desktop, a browser panel next to the conversation.', status: 'development'},
          {title: 'A tray icon', body: 'On desktop, an icon in the tray that keeps Another one click away.', status: 'development'},
        ]},
        {label: 'Limits', title: 'What to expect from an alpha', note: 'We would rather tell you now.', items: [
          {title: 'The phone apps sell nothing', body: 'The iOS and Android store apps do not sell credit. Buy credit on the web or on desktop.'},
          {title: 'Some screens are not finished', body: 'Chat, the browser panel and the tray are still being built. Parts may change or move.'},
          {title: 'No mobile downloads yet', body: 'The download page marks the phone apps as coming soon until the stores list them.'},
        ]},
      ],
      reading: [
        {title: 'The LLM Gateway', body: 'The product behind every model call in the app.', href: '/gateway'},
        {title: 'Kombi cloud agents', body: 'The agents that answer in the web and phone apps.', href: '/products/cloud-agents'},
        {title: 'Models and prices', body: 'Every model the app can use, with its price.', href: '/models'},
        {title: 'Download', body: 'Choose the build for your device.', href: '/#downloads'},
      ],
    },
    gateway: {
      path: '/gateway',
      status: 'alpha',
      name: 'LLM Gateway',
      tag: 'Compatible with the standards',
      card: 'One endpoint for chat, reasoning, vision and speech models. It speaks the OpenAI and Anthropic APIs and works with MCP clients.',
      lead: '', description: '', sections: [], reading: [],
    },
    'cloud-agents': {
      path: '/products/cloud-agents',
      status: 'development',
      name: 'Kombi',
      tag: 'Cloud agents',
      card: 'Kombi is our name for a cloud agent: an AI agent that runs on our servers, not on your device.',
      lead: 'Kombi is Another’s name for a cloud agent: an AI agent that runs on Another’s servers instead of your device. Kombis are in development and not open to everyone yet.',
      description: 'Kombi is Another’s name for a cloud agent: an AI agent that runs on our servers, not on your device. In development.',
      sections: [
        {label: 'What it is', title: 'A Kombi is a cloud agent', note: 'People see “Kombi”. The product pages and the documentation say “cloud agents”.', items: [
          {title: 'It runs in the cloud', body: 'A Kombi runs on Another’s servers, so your phone or laptop does not do the heavy work.'},
          {title: 'It uses the gateway', body: 'Its model calls go through the Another LLM Gateway and are charged to your Another balance. No provider key sits in the agent.'},
          {title: 'The name', body: 'Kombi is a friendly word for a buddy. The app shows “Kombi”, never “agent”, to ordinary users.'},
        ]},
        {label: 'Who it is for', title: 'People who want work done without their device', note: 'We describe the design here. Not all of it is built.', items: [
          {title: 'Everyone who chats with Another', body: 'The web and phone apps use a cloud agent for chat. You do not choose where it runs.'},
          {title: 'Administrators of a team', body: 'The design lets administrators create, edit and publish Kombis for their people. Ordinary users never see the admin screens.', status: 'planned'},
        ]},
        {label: 'How it works', title: 'What is under a Kombi', note: 'For people who want to know.', items: [
          {title: 'An agent runtime and its tools', body: 'A Kombi is built from an agent runtime and, when it needs them, its own MCP servers. MCP servers attach by URL over streamable HTTP.'},
          {title: 'Open protocols', body: 'A Kombi speaks the A2A agent protocol. It can draw screens in the app with A2UI, a format for interfaces that an agent describes.'},
          {title: 'You stay in control', body: 'The design shows each run, and asks for your approval before a Kombi takes a step that needs it. Every tool call shows as a step in the conversation.', status: 'planned'},
        ]},
        {label: 'Status', title: 'What exists and what is designed', note: 'We label each part by its real state.', items: [
          {title: 'A first shared cloud agent', body: 'A first shared agent is set up for the app’s chat. The chat screens in the app are still being finished.', status: 'development'},
          {title: 'A page to find and start Kombis', body: 'The design is done: find a Kombi, read its listing and start it. It is not built yet.', status: 'planned'},
          {title: 'Runs you can follow and approve', body: 'The design lists your runs and shows an approval card when a Kombi asks before it acts. It is not built yet.', status: 'planned'},
          {title: 'Kombis for your team', body: 'Administrators create and edit Kombis for their people. It is not built yet.', status: 'planned'},
        ]},
        {label: 'Limits', title: 'What to expect', note: 'Kombis are not open to everyone.', items: [
          {title: 'Not open yet', body: 'You cannot start your own Kombi today. The alpha has one shared agent.'},
          {title: 'Design is not a promise of dates', body: 'We give no dates for the planned parts.'},
        ]},
      ],
      reading: [
        {title: 'The LLM Gateway', body: 'How a Kombi reaches its models.', href: '/gateway'},
        {title: 'MCP guide', body: 'How MCP servers attach to Another, and how Kombis can bring their own.', href: '/integrations/mcp'},
        {title: 'The Another app', body: 'Where you will use Kombis.', href: '/products/another-app'},
        {title: 'Models and prices', body: 'What a Kombi’s model calls cost.', href: '/models'},
      ],
    },
    'on-prem-models': {
      path: '/products/on-prem-models',
      status: 'alpha',
      name: 'On-prem model hosting',
      tag: 'Your hardware or ours',
      card: 'Models hosted on a client’s hardware or on ours, and served through the same gateway.',
      lead: 'Host models on your own hardware or on ours, and reach them through the Another LLM Gateway. We already serve some models from our own servers. Hosting on a client’s hardware is planned.',
      description: 'Host AI models on your own hardware or on Another’s, and serve them through the Another LLM Gateway. Our own servers run today; client hardware is planned.',
      sections: [
        {label: 'What it is', title: 'Models on hardware you choose, behind one address', note: 'Your tools keep one address, whatever hardware serves the model.', items: [
          {title: 'Open-weight models on your own servers', body: 'You run the model server. The gateway sends requests to it, like it does to a partner cloud.'},
          {title: 'Served through the gateway', body: 'Your tools call the Another LLM Gateway. It sends each request to the server that hosts the model.'},
        ]},
        {label: 'Who it is for', title: 'Teams that want to choose where a model runs', note: 'Reasons differ by team.', items: [
          {title: 'A team with its own GPUs', body: 'You already have the hardware. The gateway gives you sign-in, limits and billing in front of it.'},
          {title: 'A team that wants Another to host', body: 'We run the model on our own servers and serve it through the gateway, as we do for some models today.'},
        ]},
        {label: 'How it works', title: 'A provider is an address and an API', note: 'The gateway is configured, not rebuilt, for each hosting choice.', items: [
          {title: 'Servers that speak a known API', body: 'The gateway reaches a model server over the OpenAI Responses or Chat Completions API, the Anthropic Messages API, or a whisper.cpp server.'},
          {title: 'Same rules for every model', body: 'A hosted model uses the same sign-in, rate limits and billing as every other model in the gateway.'},
          {title: 'Your tools do not change', body: 'Your tools keep calling the same base URL. Only the model id changes.'},
        ]},
        {label: 'Status', title: 'Our servers today, yours next', note: 'The models page shows which models run on which hardware.', items: [
          {title: 'On Another’s hardware', body: 'Some models already run on our own llama.cpp and whisper.cpp servers, such as qwen3-4b-thinking, qwen3-vl-2b-thinking and whisper-large-v3-turbo-local.', status: 'alpha'},
          {title: 'On your hardware', body: 'We plan to host models on a client’s own machines, behind the same gateway. Tell us what you need.', status: 'planned'},
        ]},
        {label: 'Limits', title: 'What to expect from our own servers', note: 'These are the limits we know today.', items: [
          {title: 'One request at a time per model', body: 'Our llama.cpp server handles one request at a time for each model. A model that is asleep is slow to answer.'},
          {title: 'Some servers are not always up', body: 'Our own speech-to-text server is not always running. The same model family on a partner cloud always is.'},
        ]},
      ],
      reading: [
        {title: 'Which models run on our servers', body: 'The models page shows where each model runs.', href: '/models'},
        {title: 'The LLM Gateway', body: 'The product that serves hosted models.', href: '/gateway'},
        {title: 'Adapting to your needs', body: 'How we work with a client on hosting and tools.', href: '/solutions/adapting-to-your-needs'},
        {title: 'Responses API reference', body: 'How to call any model in the gateway.', href: '/docs/api/responses'},
      ],
      more: {label: 'See which models run on our servers', href: '/models'},
    },
  },
  fr: {
    'another-app': {
      path: '/products/another-app',
      status: 'alpha',
      name: 'L’app Another',
      tag: 'Harnais maison',
      card: 'Notre propre harnais pour travailler avec des modèles et des agents, sur ordinateur, web et mobile.',
      lead: 'L’app Another est notre propre harnais : l’application qui relie vous, vos outils et les modèles d’IA. Elle tourne sur ordinateur, sur le web et sur mobile. Elle est en alpha : certaines parties ne sont pas encore dans votre app.',
      description: 'L’app Another est notre harnais maison pour travailler avec des modèles et des agents d’IA, sur ordinateur, web et mobile. En alpha.',
      sections: [
        {label: 'Ce que c’est', title: 'Un harnais que nous construisons nous-mêmes', note: 'Un harnais est le logiciel qui relie un modèle à une personne, à ses outils et à ses fichiers.', items: [
          {title: 'Un seul code, trois sortes d’app', body: 'L’app est écrite en Flutter, avec un cœur en Rust qui porte la logique. Un seul code produit l’app web, les apps pour ordinateur et les apps pour téléphone.'},
          {title: 'Les modèles passent uniquement par notre passerelle', body: 'Chaque appel de modèle passe par la passerelle LLM d’Another. Vous retrouvez dans l’app les mêmes modèles et les mêmes prix que dans vos propres outils.'},
          {title: 'Vous seul signez', body: 'Chaque appareil garde une clé de signature dans son coffre sécurisé, et la clé ne quitte jamais l’appareil. Dans le navigateur, la clé n’est pas exportable.'},
        ]},
        {label: 'Pour qui', title: 'Les personnes qui travaillent avec des modèles et des agents', note: 'L’alpha est ouverte à qui accepte d’essayer un produit inachevé.', items: [
          {title: 'Qui veut un seul endroit pour travailler avec l’IA', body: 'Vous vous connectez, voyez votre solde, achetez du crédit et lisez votre consommation dans une seule app, sur l’appareil que vous avez.'},
          {title: 'Les développeurs qui veulent les mêmes modèles dans leurs outils', body: 'La passerelle derrière l’app est aussi ouverte à vos propres outils. Voir les docs et la page des tarifs.'},
        ]},
        {label: 'Comment ça marche', title: 'Où tourne le travail', note: 'Le lieu dépend de l’appareil.', items: [
          {title: 'Sur ordinateur, l’agent tourne sur votre appareil', body: 'L’app pour ordinateur parle à un processus d’agent qui tourne sur votre propre machine.'},
          {title: 'Sur le web et le téléphone, l’agent tourne dans le cloud', body: 'Les apps web et téléphone parlent à un agent cloud. Nous l’appelons Kombi.'},
          {title: 'Vos appareils peuvent partager les conversations', body: 'Vos propres appareils peuvent partager l’historique des conversations, scellé pour que seuls vos appareils le lisent. Cette partie est en développement.', status: 'development'},
        ]},
        {label: 'État', title: 'Ce que vous pouvez utiliser aujourd’hui', note: 'L’alpha avance chaque semaine. La page de téléchargement indique les versions disponibles.', items: [
          {title: 'L’app web', body: 'Ouvrez-la dans votre navigateur. Il n’y a rien à installer.', status: 'alpha'},
          {title: 'L’app pour ordinateur', body: 'Des versions pour Windows, macOS et Linux. La page de téléchargement lie chaque version une fois sa publication vérifiée. L’app se met à jour depuis un flux signé.', status: 'alpha'},
          {title: 'Solde, crédit et consommation', body: 'Consultez votre solde, achetez du crédit, et lisez vos reçus et votre consommation.', status: 'alpha'},
          {title: 'Discuter avec un agent', body: 'Discutez avec un agent qui répond pour de vrai, sur le web et sur le téléphone.', status: 'development'},
          {title: 'Apps pour téléphone', body: 'Des apps iOS et Android dans les boutiques. Les téléchargements mobiles arrivent bientôt.', status: 'development'},
          {title: 'Un navigateur à côté du chat', body: 'Sur ordinateur, un panneau de navigateur à côté de la conversation.', status: 'development'},
          {title: 'Une icône dans la zone de notification', body: 'Sur ordinateur, une icône qui garde Another à un clic.', status: 'development'},
        ]},
        {label: 'Limites', title: 'Ce qu’il faut attendre d’une alpha', note: 'Mieux vaut vous le dire maintenant.', items: [
          {title: 'Les apps pour téléphone ne vendent rien', body: 'Les apps iOS et Android des boutiques ne vendent pas de crédit. Achetez du crédit sur le web ou sur ordinateur.'},
          {title: 'Certains écrans ne sont pas finis', body: 'Le chat, le panneau de navigateur et l’icône de notification sont encore en construction. Des parties peuvent changer ou bouger.'},
          {title: 'Pas encore de téléchargement mobile', body: 'La page de téléchargement indique les apps pour téléphone comme bientôt disponibles, jusqu’à leur parution dans les boutiques.'},
        ]},
      ],
      reading: [
        {title: 'La passerelle LLM', body: 'Le produit derrière chaque appel de modèle de l’app.', href: '/gateway'},
        {title: 'Les agents cloud Kombi', body: 'Les agents qui répondent dans les apps web et téléphone.', href: '/products/cloud-agents'},
        {title: 'Modèles et prix', body: 'Chaque modèle que l’app peut utiliser, avec son prix.', href: '/models'},
        {title: 'Télécharger', body: 'Choisissez la version pour votre appareil.', href: '/#downloads'},
      ],
    },
    gateway: {
      path: '/gateway',
      status: 'alpha',
      name: 'Passerelle LLM',
      tag: 'Compatible avec les standards',
      card: 'Un seul point d’accès pour les modèles de chat, de raisonnement, de vision et de parole. Elle parle les API OpenAI et Anthropic et fonctionne avec les clients MCP.',
      lead: '', description: '', sections: [], reading: [],
    },
    'cloud-agents': {
      path: '/products/cloud-agents',
      status: 'development',
      name: 'Kombi',
      tag: 'Agents cloud',
      card: 'Kombi est notre nom pour un agent cloud : un agent d’IA qui tourne sur nos serveurs, pas sur votre appareil.',
      lead: 'Kombi est le nom, chez Another, d’un agent cloud : un agent d’IA qui tourne sur les serveurs d’Another plutôt que sur votre appareil. Les Kombis sont en développement et pas encore ouverts à tous.',
      description: 'Kombi est le nom, chez Another, d’un agent cloud : un agent d’IA qui tourne sur nos serveurs, pas sur votre appareil. En développement.',
      sections: [
        {label: 'Ce que c’est', title: 'Un Kombi est un agent cloud', note: 'Les personnes voient « Kombi ». Les pages produit et la documentation disent « agents cloud ».', items: [
          {title: 'Il tourne dans le cloud', body: 'Un Kombi tourne sur les serveurs d’Another : votre téléphone ou votre ordinateur ne fait pas le gros du travail.'},
          {title: 'Il passe par la passerelle', body: 'Ses appels de modèle passent par la passerelle LLM d’Another et sont débités de votre solde Another. Aucune clé de fournisseur n’est dans l’agent.'},
          {title: 'Le nom', body: 'Kombi est un mot familier pour un copain. L’app affiche « Kombi », jamais « agent », aux utilisateurs ordinaires.'},
        ]},
        {label: 'Pour qui', title: 'Qui veut du travail fait sans son appareil', note: 'Nous décrivons ici le design. Tout n’est pas construit.', items: [
          {title: 'Toute personne qui discute avec Another', body: 'Les apps web et téléphone utilisent un agent cloud pour le chat. Vous ne choisissez pas où il tourne.'},
          {title: 'Les administrateurs d’une équipe', body: 'Le design permet aux administrateurs de créer, de modifier et de publier des Kombis pour leurs équipes. Les utilisateurs ordinaires ne voient jamais les écrans d’administration.', status: 'planned'},
        ]},
        {label: 'Comment ça marche', title: 'Ce qu’il y a sous un Kombi', note: 'Pour qui veut savoir.', items: [
          {title: 'Un moteur d’agent et ses outils', body: 'Un Kombi se compose d’un moteur d’agent et, au besoin, de ses propres serveurs MCP. Les serveurs MCP se rattachent par une URL, en HTTP diffusable.'},
          {title: 'Des protocoles ouverts', body: 'Un Kombi parle le protocole d’agents A2A. Il peut dessiner des écrans dans l’app avec A2UI, un format d’interfaces décrites par un agent.'},
          {title: 'Vous gardez la main', body: 'Le design montre chaque exécution, et demande votre approbation avant qu’un Kombi fasse un pas qui l’exige. Chaque appel d’outil apparaît comme une étape de la conversation.', status: 'planned'},
        ]},
        {label: 'État', title: 'Ce qui existe et ce qui est dessiné', note: 'Nous indiquons l’état réel de chaque partie.', items: [
          {title: 'Un premier agent cloud partagé', body: 'Un premier agent partagé est en place pour le chat de l’app. Les écrans de chat de l’app sont encore en cours de finition.', status: 'development'},
          {title: 'Une page pour trouver et lancer des Kombis', body: 'Le design est fait : trouver un Kombi, lire sa fiche et le lancer. Ce n’est pas encore construit.', status: 'planned'},
          {title: 'Des exécutions à suivre et à approuver', body: 'Le design liste vos exécutions et affiche une carte d’approbation quand un Kombi demande avant d’agir. Ce n’est pas encore construit.', status: 'planned'},
          {title: 'Des Kombis pour votre équipe', body: 'Les administrateurs créent et modifient des Kombis pour leurs équipes. Ce n’est pas encore construit.', status: 'planned'},
        ]},
        {label: 'Limites', title: 'Ce qu’il faut attendre', note: 'Les Kombis ne sont pas ouverts à tous.', items: [
          {title: 'Pas encore ouvert', body: 'Vous ne pouvez pas lancer votre propre Kombi aujourd’hui. L’alpha a un seul agent partagé.'},
          {title: 'Un design n’est pas une promesse de dates', body: 'Nous ne donnons aucune date pour les parties prévues.'},
        ]},
      ],
      reading: [
        {title: 'La passerelle LLM', body: 'Comment un Kombi atteint ses modèles.', href: '/gateway'},
        {title: 'Guide MCP', body: 'Comment les serveurs MCP se rattachent à Another, et comment les Kombis peuvent apporter les leurs.', href: '/integrations/mcp'},
        {title: 'L’app Another', body: 'Là où vous utiliserez les Kombis.', href: '/products/another-app'},
        {title: 'Modèles et prix', body: 'Ce que coûtent les appels de modèle d’un Kombi.', href: '/models'},
      ],
    },
    'on-prem-models': {
      path: '/products/on-prem-models',
      status: 'alpha',
      name: 'Hébergement de modèles sur site',
      tag: 'Votre matériel ou le nôtre',
      card: 'Des modèles hébergés sur le matériel d’un client ou sur le nôtre, et servis par la même passerelle.',
      lead: 'Hébergez des modèles sur votre matériel ou sur le nôtre, et atteignez-les par la passerelle LLM d’Another. Nous servons déjà certains modèles depuis nos propres serveurs. L’hébergement sur le matériel d’un client est prévu.',
      description: 'Hébergez des modèles d’IA sur votre matériel ou sur celui d’Another, et servez-les par la passerelle LLM d’Another. Nos serveurs tournent déjà ; le matériel client est prévu.',
      sections: [
        {label: 'Ce que c’est', title: 'Des modèles sur le matériel de votre choix, derrière une seule adresse', note: 'Vos outils gardent une seule adresse, quel que soit le matériel qui sert le modèle.', items: [
          {title: 'Des modèles à poids ouverts sur vos serveurs', body: 'Vous faites tourner le serveur de modèle. La passerelle lui envoie les requêtes, comme à un cloud partenaire.'},
          {title: 'Servis par la passerelle', body: 'Vos outils appellent la passerelle LLM d’Another. Elle envoie chaque requête au serveur qui héberge le modèle.'},
        ]},
        {label: 'Pour qui', title: 'Les équipes qui veulent choisir où tourne un modèle', note: 'Les raisons varient selon l’équipe.', items: [
          {title: 'Une équipe qui a ses propres GPU', body: 'Vous avez déjà le matériel. La passerelle ajoute devant lui la connexion, les limites et la facturation.'},
          {title: 'Une équipe qui veut qu’Another héberge', body: 'Nous faisons tourner le modèle sur nos propres serveurs et le servons par la passerelle, comme pour certains modèles aujourd’hui.'},
        ]},
        {label: 'Comment ça marche', title: 'Un fournisseur est une adresse et une API', note: 'On configure la passerelle pour chaque choix d’hébergement ; on ne la reconstruit pas.', items: [
          {title: 'Des serveurs qui parlent une API connue', body: 'La passerelle joint un serveur de modèle par l’API Responses ou Chat Completions d’OpenAI, par l’API Messages d’Anthropic, ou par un serveur whisper.cpp.'},
          {title: 'Les mêmes règles pour chaque modèle', body: 'Un modèle hébergé suit la même connexion, les mêmes limites de débit et la même facturation que tout autre modèle de la passerelle.'},
          {title: 'Vos outils ne changent pas', body: 'Vos outils appellent toujours la même URL de base. Seul l’identifiant du modèle change.'},
        ]},
        {label: 'État', title: 'Nos serveurs aujourd’hui, les vôtres ensuite', note: 'La page des modèles indique quel modèle tourne sur quel matériel.', items: [
          {title: 'Sur le matériel d’Another', body: 'Certains modèles tournent déjà sur nos propres serveurs llama.cpp et whisper.cpp, comme qwen3-4b-thinking, qwen3-vl-2b-thinking et whisper-large-v3-turbo-local.', status: 'alpha'},
          {title: 'Sur votre matériel', body: 'Nous prévoyons d’héberger des modèles sur les machines d’un client, derrière la même passerelle. Dites-nous ce qu’il vous faut.', status: 'planned'},
        ]},
        {label: 'Limites', title: 'Ce qu’il faut attendre de nos propres serveurs', note: 'Voici les limites que nous connaissons aujourd’hui.', items: [
          {title: 'Une requête à la fois par modèle', body: 'Notre serveur llama.cpp traite une requête à la fois pour chaque modèle. Un modèle en veille est lent à répondre.'},
          {title: 'Certains serveurs ne sont pas toujours allumés', body: 'Notre propre serveur de parole en texte ne tourne pas toujours. Le même modèle chez un cloud partenaire, si.'},
        ]},
      ],
      reading: [
        {title: 'Quels modèles tournent sur nos serveurs', body: 'La page des modèles indique où tourne chaque modèle.', href: '/models'},
        {title: 'La passerelle LLM', body: 'Le produit qui sert les modèles hébergés.', href: '/gateway'},
        {title: 'S’adapter à vos besoins', body: 'Comment nous travaillons avec un client sur l’hébergement et les outils.', href: '/solutions/adapting-to-your-needs'},
        {title: 'Référence de l’API Responses', body: 'Comment appeler n’importe quel modèle de la passerelle.', href: '/docs/api/responses'},
      ],
      more: {label: 'Voir quels modèles tournent sur nos serveurs', href: '/models'},
    },
  },
};

export const productsPage = {
  en: {
    title: 'Products', eyebrow: 'Products', lead: 'Another is four products that work together: the Another app, the LLM Gateway, Kombi cloud agents and on-prem model hosting.',
    description: 'The Another app, the LLM Gateway, Kombi cloud agents and on-prem model hosting. Each product shows its real state: alpha, in development or planned.',
    read: 'Read more', itemList: 'The Another products', solutions: 'See how we adapt to your needs', openProduct: 'All products', reading: 'Further reading', readingNote: 'Go deeper: the docs, the reference and the lists.',
  },
  fr: {
    title: 'Produits', eyebrow: 'Produits', lead: 'Another, ce sont quatre produits qui fonctionnent ensemble : l’app Another, la passerelle LLM, les agents cloud Kombi et l’hébergement de modèles sur site.',
    description: 'L’app Another, la passerelle LLM, les agents cloud Kombi et l’hébergement de modèles sur site. Chaque produit indique son état réel : alpha, en développement ou prévu.',
    read: 'En savoir plus', itemList: 'Les produits Another', solutions: 'Voir comment nous nous adaptons à vos besoins', openProduct: 'Tous les produits', reading: 'Pour aller plus loin', readingNote: 'Allez plus loin : les docs, la référence et les listes.',
  },
} as const;

export const docsPage = {
  en: {
    title: 'Docs', eyebrow: 'Developers', lead: 'Everything you need to call Another’s models from your own tools: sign in, make a call, stream an answer, pick a model and connect your tools.',
    description: 'Documentation for the Another LLM Gateway: authentication, the Responses and Messages APIs, streaming, models and prices, and guides for OpenCode and MCP.', more: 'Read more',
    cards: [
      {title: 'Authentication', body: 'Get a token with the device grant. No API key to leak.', href: '/docs/authentication'},
      {title: 'Responses API', body: 'Create a response, chain turns, run in the background.', href: '/docs/api/responses'},
      {title: 'Messages API', body: 'The Anthropic Messages API, with the Anthropic SDK.', href: '/docs/api/messages'},
      {title: 'Streaming', body: 'Server-sent events, the compact stream and the WebSocket mode.', href: '/docs/streaming'},
      {title: 'Models and prices', body: 'Every model in the gateway, with its limits and its price.', href: '/models'},
      {title: 'Integrations', body: 'Guides for OpenCode and MCP clients.', href: '/integrations'},
    ],
  },
  fr: {
    title: 'Docs', eyebrow: 'Développeurs', lead: 'Tout pour appeler les modèles d’Another depuis vos propres outils : se connecter, faire un appel, recevoir une réponse en flux, choisir un modèle et brancher vos outils.',
    description: 'Documentation de la passerelle LLM d’Another : authentification, API Responses et Messages, flux, modèles et prix, et guides pour OpenCode et MCP.', more: 'En savoir plus',
    cards: [
      {title: 'Authentification', body: 'Obtenez un jeton avec le flux d’appareil. Pas de clé d’API à laisser fuiter.', href: '/docs/authentication'},
      {title: 'API Responses', body: 'Créer une réponse, enchaîner les tours, travailler en arrière-plan.', href: '/docs/api/responses'},
      {title: 'API Messages', body: 'L’API Messages d’Anthropic, avec le SDK d’Anthropic.', href: '/docs/api/messages'},
      {title: 'Flux', body: 'Événements serveur, flux compact et mode WebSocket.', href: '/docs/streaming'},
      {title: 'Modèles et prix', body: 'Chaque modèle de la passerelle, avec ses limites et son prix.', href: '/models'},
      {title: 'Intégrations', body: 'Des guides pour OpenCode et les clients MCP.', href: '/integrations'},
    ],
  },
} as const;
