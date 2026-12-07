import type {Locale} from './site';
import type {Reading, Section, Status} from './products';

// The solutions pages: one index and one long page per topic. Sources are listed in the pull request. A planned topic carries the
// status `planned` and no date.

export const solutionSlugs = ['networking-and-bandwidth', 'http3-and-quic', 'ai-security', 'adapting-to-your-needs'] as const;
export type SolutionSlug = (typeof solutionSlugs)[number];

export type Topic = {
  status: Status;
  title: string;
  short: string;
  tag: string;
  card: string;
  lead: string;
  description: string;
  sections: Section[];
  reading: Reading[];
};

export const solutionsPage = {
  en: {
    path: '/solutions', title: 'Built for your needs', eyebrow: 'Solutions',
    lead: 'We adapt Another to what your team needs. We studied the whole networking stack, and our gateway answers the problems we found.',
    description: 'Another adapts to your needs: less bandwidth on poor links, HTTP/3 and QUIC (planned), a security team for AI threats (planned), and hosting that fits you.',
    read: 'Read more', ctaTitle: 'Start with your needs', ctaBody: 'Try the gateway and the app today, then tell us what your team needs.', label: 'Topics',
  },
  fr: {
    path: '/solutions', title: 'Pensé pour vos besoins', eyebrow: 'Solutions',
    lead: 'Nous adaptons Another aux besoins de votre équipe. Nous avons étudié toute la pile réseau, et notre passerelle répond aux problèmes que nous avons trouvés.',
    description: 'Another s’adapte à vos besoins : moins de bande passante sur les liaisons faibles, HTTP/3 et QUIC (prévu), une équipe de sécurité pour les menaces liées à l’IA (prévu), et un hébergement sur mesure.',
    read: 'En savoir plus', ctaTitle: 'Partons de vos besoins', ctaBody: 'Essayez la passerelle et l’app dès aujourd’hui, puis dites-nous ce dont votre équipe a besoin.', label: 'Sujets',
  },
} as const;

export const solutions: Record<Locale, Record<SolutionSlug, Topic>> = {
  en: {
    'networking-and-bandwidth': {
      status: 'alpha',
      title: 'Networking and bandwidth',
      short: 'Networking',
      tag: 'Less data on poor links',
      card: 'What we found in the network stack, and how the gateway sends less data.',
      lead: 'Phones on weak, metered networks need an AI service that sends little and survives a dropped link. This page lists the problems we found in the network stack and what the gateway does about each one.',
      description: 'The network problems we found and how the Another gateway uses less bandwidth: a compact stream, chained turns, background responses and CBOR clients.',
      sections: [
        {label: 'The problems', title: 'What goes wrong on a poor network', note: 'These are the problems we designed against.', items: [
          {title: 'Every answer is heavy', body: 'The standard event stream wraps each token in JSON and an event header. On a metered link, that overhead is real money and real waiting.'},
          {title: 'Every turn resends the whole conversation', body: 'A client that sends the full history on each turn pays for it again on every message.'},
          {title: 'A dropped link loses the answer', body: 'Mobile links drop often, and networks between you and the server can cut a connection that stays quiet. A long answer should not depend on one open connection.'},
          {title: 'JSON is heavy for the calls themselves', body: 'Field names repeat in every request and response.'},
        ]},
        {label: 'What we did', title: 'How the gateway answers', note: 'Each row is built. The status says how far it reaches.', items: [
          {title: 'A compact stream', body: 'A client that sends Accept: application/cbor-seq gets a compact binary stream instead of JSON events. It sends a header item at once, the answer’s text in batches, and a last item with the usage. The first token goes out at once, then the gateway flushes at least every 50 ms. It is meant for Another’s own apps, and its layout is not documented for other clients yet.', status: 'alpha'},
          {title: 'Chained turns', body: 'The gateway stores each response. A client sends only the new turn and the id of the previous response. Our agent runtime chains every interactive call this way.', status: 'alpha'},
          {title: 'Background responses', body: 'A client can start a response, then read it later, follow it as a stream, or cancel it. The answer does not depend on one connection staying open.', status: 'alpha'},
          {title: 'CBOR with short keys in our clients', body: 'Our generated clients speak CBOR with compact field keys instead of JSON. The download lookup of this very site works that way.', status: 'alpha'},
          {title: 'A WebSocket mode', body: 'A client can keep one WebSocket open and send each turn on it, instead of opening a new request each time. The gateway serves it, but it is not reachable from outside the platform yet.', status: 'development'},
        ]},
        {label: 'The measurement', title: 'What we measured', note: 'One benchmark. Not a field study.', items: [
          {title: 'About 10 KB instead of about 165 KB', body: 'For a 500-token answer, the compact stream took about 10,064 bytes on the wire. The Responses API event stream took about 165,289 bytes. That is roughly 94% less. The Chat Completions stream took about 178,754 bytes, and the Anthropic Messages stream about 97,591 bytes. The compact stream took about 10,000 bytes for each.', status: 'alpha'},
          {title: 'How we measured', body: 'One desktop computer, an answer at 40 tokens a second, 16 tokens or 100 ms per batch. The test assumes 74 bytes of overhead for each flush. That figure is an assumption, not a measurement. The gateway now flushes the first token at once and then at least every 50 ms.'},
          {title: 'Compression adds little', body: 'In the same benchmark, compression saved only about 7% more, so the compact stream is not compressed.'},
          {title: 'What we have not measured', body: 'We have no field figures from real phones on real networks yet. We will not quote any until we do.'},
        ]},
        {label: 'Limits', title: 'What to know', note: 'Compact is a choice of the client.', items: [
          {title: 'Other clients keep JSON events', body: 'The gateway sends the standard event stream to any client that does not ask for the compact one. Third-party SDKs keep working unchanged.'},
          {title: 'A cut stream has no last item', body: 'A compact stream that ends with no last item was cut. A client must treat it as an error and not as a finished answer.'},
        ]},
      ],
      reading: [
        {title: 'Streaming reference', body: 'Server-sent events, and what is not available yet.', href: '/docs/streaming'},
        {title: 'Responses API reference', body: 'Chain turns with previous_response_id, and run in the background.', href: '/docs/api/responses'},
        {title: 'HTTP/3 and QUIC', body: 'What we plan next for the network.', href: '/solutions/http3-and-quic'},
        {title: 'The LLM Gateway', body: 'The product these answers belong to.', href: '/gateway'},
      ],
    },
    'http3-and-quic': {
      status: 'planned',
      title: 'HTTP/3 and QUIC',
      short: 'HTTP/3 and QUIC',
      tag: 'Planned',
      card: 'QUIC is on the way: streams that do not block each other and connections that survive a network change.',
      lead: 'HTTP/3 over QUIC is planned for Another. It is a better fit for phones that lose signal and change network. It is not switched on in production, and we give no date.',
      description: 'HTTP/3 and QUIC are planned for Another: streams that do not block each other and connections that survive a network change. Not live yet.',
      sections: [
        {label: 'Why', title: 'What QUIC fixes', note: 'Two problems of TCP on a mobile link.', items: [
          {title: 'One lost packet stalls every stream', body: 'On TCP, one lost packet holds up all the streams of a connection. QUIC streams do not block each other.'},
          {title: 'A phone that changes network must reconnect', body: 'A QUIC connection can survive a change of network, and it reconnects faster after a drop.'},
        ]},
        {label: 'The design', title: 'What we decided', note: 'These choices are made. The server side is not on.', items: [
          {title: 'HTTP/3 ends at the edge', body: 'The client talks HTTP/3 to our edge. Behind the edge, services keep using HTTP/2 and HTTP/1.1. No QUIC enters the services.', status: 'planned'},
          {title: 'HTTP/2 is always the fallback', body: 'A client that cannot reach us over QUIC goes back to HTTP/2. The fallback is one way, and the client remembers it for a week, so the app does not retry on every start.', status: 'planned'},
          {title: 'No 0-RTT on signed requests', body: 'We turn off 0-RTT early data on authenticated endpoints. A server cannot tell a fresh early request from a replay, and a replayed payment is not acceptable.', status: 'planned'},
          {title: 'One probe per server', body: 'A client built with HTTP/3 support probes each server once and keeps the outcome. One client handles both HTTP/3 and HTTP/2.', status: 'planned'},
        ]},
        {label: 'Status', title: 'Where it stands', note: 'No date.', items: [
          {title: 'Client library', body: 'Our client library can already try HTTP/3 and fall back to HTTP/2, behind a build feature.', status: 'development'},
          {title: 'Servers', body: 'We have not switched HTTP/3 on in production. UDP must reach our edge first.', status: 'planned'},
          {title: 'Field data first', body: 'Clients will report each probe’s outcome and latency, with the type of network and the operator. Reports carry no IP address and no device or person id. We want field data before we decide on a setup.', status: 'planned'},
        ]},
        {label: 'Limits', title: 'What could go wrong', note: 'We name the risks.', items: [
          {title: 'Some networks block UDP', body: 'A network that blocks UDP stops QUIC. The client then falls back to HTTP/2, and the first connection to a server takes a little longer, once.'},
          {title: 'QUIC saves no bandwidth by itself', body: 'HTTP/3 helps with loss and with changing networks. It does not shrink the data. The bandwidth work is on the networking page.'},
        ]},
      ],
      reading: [
        {title: 'Networking and bandwidth', body: 'What already shrinks the data.', href: '/solutions/networking-and-bandwidth'},
        {title: 'Streaming reference', body: 'How answers stream today.', href: '/docs/streaming'},
        {title: 'The LLM Gateway', body: 'The product behind the traffic.', href: '/gateway'},
        {title: 'All solutions', body: 'The other topics.', href: '/solutions'},
      ],
    },
    'ai-security': {
      status: 'planned',
      title: 'Security for AI work',
      short: 'AI security',
      tag: 'Planned',
      card: 'We plan a security team focused on AI threats, such as malicious skills.',
      lead: 'AI work brings its own threats. We plan to have a security team that works on them, such as malicious skills. The team is planned. Its scope is not set yet.',
      description: 'Another plans a security team focused on AI threats such as malicious skills. What protects you in the products today, and what is planned.',
      sections: [
        {label: 'Why', title: 'AI work has its own threats', note: 'An agent acts on your behalf.', items: [
          {title: 'Malicious skills', body: 'A skill is a set of instructions and tools that an agent loads. A malicious one can steer an agent or misuse what the agent can reach.'},
          {title: 'Tools that act', body: 'An agent that calls tools can change things. What it may do must stay under your control.'},
        ]},
        {label: 'Today', title: 'What protects you now', note: 'These are in the products today or in their design.', items: [
          {title: 'No API keys to leak', body: 'A tool signs in as you with the OAuth device grant. The access token lasts 5 minutes.', status: 'alpha'},
          {title: 'Credentials stay sealed', body: 'When you attach an MCP server, the agent never sees its credential. Another leases it for each call.', status: 'alpha'},
          {title: 'Every tool call is visible', body: 'Each tool call shows as a step in the conversation.', status: 'alpha'},
          {title: 'Device keys stay on the device', body: 'Each device keeps its signing key in its secure keystore, and the key never leaves it.', status: 'alpha'},
          {title: 'Safe browsing in the in-app browser', body: 'The design requires site isolation and safe browsing, and the model can never pass a safety warning.', status: 'development'},
        ]},
        {label: 'Planned', title: 'A security team for AI work', note: 'We give no date.', items: [
          {title: 'A team focused on AI threats', body: 'We plan to have a security team focused on AI threats, such as malicious skills. We will say what it covers when it exists.', status: 'planned'},
        ]},
        {label: 'Limits', title: 'What this page does not say', note: 'We do not claim more than we do.', items: [
          {title: 'No certification', body: 'We claim no security certification.'},
          {title: 'The team’s scope is open', body: 'We have not set what the team will check, or how.'},
        ]},
      ],
      reading: [
        {title: 'MCP guide', body: 'How MCP servers attach, and how credentials stay sealed.', href: '/integrations/mcp'},
        {title: 'Authentication', body: 'How sign-in works.', href: '/docs/authentication'},
        {title: 'Kombi cloud agents', body: 'The agents that act for you.', href: '/products/cloud-agents'},
        {title: 'All solutions', body: 'The other topics.', href: '/solutions'},
      ],
    },
    'adapting-to-your-needs': {
      status: 'alpha',
      title: 'Adapting to your needs',
      short: 'Your needs',
      tag: 'On-prem and more',
      card: 'We adapt to the client: which models, which tools, and which hardware serves them.',
      lead: 'We adapt Another to what your team needs. You choose the models, the tools and where the models run. The gateway keeps one address for all of it.',
      description: 'Another adapts to your needs: choose the models, connect your tools, and host models on your hardware or on ours behind one gateway.',
      sections: [
        {label: 'Models', title: 'The models you use', note: 'Start from the work, then pick the model.', items: [
          {title: 'The models in the gateway', body: 'Text, vision, speech-to-text and text-to-speech models, each with its limits and price on the models page.', status: 'alpha'},
          {title: 'Your own models', body: 'Host a model yourself and have the gateway serve it next to the others.', status: 'planned'},
        ]},
        {label: 'Tools', title: 'The tools you use', note: 'The gateway follows open APIs.', items: [
          {title: 'Any OpenAI or Anthropic SDK', body: 'Change one URL and your SDK talks to the gateway.', status: 'alpha'},
          {title: 'OpenCode and MCP clients', body: 'Guides show how to set them up with the same sign-in.', status: 'alpha'},
        ]},
        {label: 'Hardware', title: 'The hardware that serves the models', note: 'Ours today. Yours is planned.', items: [
          {title: 'Another’s servers', body: 'Some models already run on our own llama.cpp and whisper.cpp servers.', status: 'alpha'},
          {title: 'A client’s servers', body: 'We plan to host models on a client’s own machines, behind the same gateway.', status: 'planned'},
        ]},
        {label: 'Network', title: 'The network you have', note: 'We designed for weak links.', items: [
          {title: 'Less data on poor links', body: 'The gateway sends compact streams and does not resend history. See the networking page.', status: 'alpha'},
          {title: 'HTTP/3 and QUIC', body: 'Planned.', status: 'planned'},
        ]},
        {label: 'Limits', title: 'What to expect', note: 'We are in alpha.', items: [
          {title: 'Talk to us', body: 'The contact page sends your message to our team. Tell us what your team needs.'},
          {title: 'No promised dates', body: 'We give no dates for planned parts.'},
        ]},
      ],
      reading: [
        {title: 'On-prem model hosting', body: 'The product for hosting models.', href: '/products/on-prem-models'},
        {title: 'Networking and bandwidth', body: 'What we did for poor links.', href: '/solutions/networking-and-bandwidth'},
        {title: 'Integrations', body: 'OpenCode, MCP and the SDKs.', href: '/integrations'},
        {title: 'Models and prices', body: 'What the gateway serves today.', href: '/models'},
      ],
    },
  },
  fr: {
    'networking-and-bandwidth': {
      status: 'alpha',
      title: 'Réseau et bande passante',
      short: 'Réseau',
      tag: 'Moins de données sur les liaisons faibles',
      card: 'Ce que nous avons trouvé dans la pile réseau, et comment la passerelle envoie moins de données.',
      lead: 'Un téléphone sur un réseau faible et payé au volume a besoin d’un service d’IA qui envoie peu et survit à une liaison coupée. Cette page liste les problèmes trouvés dans la pile réseau et ce que fait la passerelle pour chacun.',
      description: 'Les problèmes réseau trouvés et comment la passerelle d’Another consomme moins de bande passante : flux compact, tours enchaînés, réponses en arrière-plan et clients CBOR.',
      sections: [
        {label: 'Les problèmes', title: 'Ce qui se passe mal sur un réseau faible', note: 'Ce sont les problèmes contre lesquels nous avons conçu.', items: [
          {title: 'Chaque réponse est lourde', body: 'Le flux d’événements standard enveloppe chaque token dans du JSON et un en-tête d’événement. Sur une liaison payée au volume, cette surcharge coûte de l’argent et du temps.'},
          {title: 'Chaque tour renvoie toute la conversation', body: 'Un client qui envoie tout l’historique à chaque tour le paie de nouveau à chaque message.'},
          {title: 'Une liaison coupée fait perdre la réponse', body: 'Les liaisons mobiles tombent souvent, et des réseaux entre vous et le serveur peuvent couper une connexion restée silencieuse. Une longue réponse ne doit pas dépendre d’une seule connexion ouverte.'},
          {title: 'Le JSON est lourd pour les appels eux-mêmes', body: 'Les noms de champs se répètent dans chaque requête et chaque réponse.'},
        ]},
        {label: 'Ce que nous avons fait', title: 'La réponse de la passerelle', note: 'Chaque ligne est construite. L’état dit jusqu’où elle va.', items: [
          {title: 'Un flux compact', body: 'Un client qui envoie Accept: application/cbor-seq reçoit un flux binaire compact au lieu d’événements JSON. Il envoie d’abord un élément d’en-tête, puis le texte de la réponse par lots, puis un dernier élément avec la consommation. Le premier token part tout de suite, puis la passerelle envoie au moins toutes les 50 ms. Il est destiné aux apps d’Another, et sa structure n’est pas encore documentée pour les autres clients.', status: 'alpha'},
          {title: 'Des tours enchaînés', body: 'La passerelle conserve chaque réponse. Un client envoie seulement le nouveau tour et l’identifiant de la réponse précédente. Notre moteur d’agent enchaîne ainsi chaque appel interactif.', status: 'alpha'},
          {title: 'Des réponses en arrière-plan', body: 'Un client peut lancer une réponse, puis la lire plus tard, la suivre en flux ou l’annuler. La réponse ne dépend pas d’une connexion qui reste ouverte.', status: 'alpha'},
          {title: 'Du CBOR à clés courtes dans nos clients', body: 'Nos clients générés parlent CBOR avec des clés de champ compactes au lieu du JSON. La recherche de téléchargement de ce site fonctionne ainsi.', status: 'alpha'},
          {title: 'Un mode WebSocket', body: 'Un client peut garder un seul WebSocket ouvert et y envoyer chaque tour, au lieu d’ouvrir une nouvelle requête à chaque fois. La passerelle le sert, mais il n’est pas encore joignable depuis l’extérieur de la plateforme.', status: 'development'},
        ]},
        {label: 'La mesure', title: 'Ce que nous avons mesuré', note: 'Un seul test. Pas une étude de terrain.', items: [
          {title: 'Environ 10 Ko au lieu d’environ 165 Ko', body: 'Pour une réponse de 500 tokens, le flux compact pesait environ 10 064 octets sur le réseau. Le flux d’événements de l’API Responses pesait environ 165 289 octets, soit près de 94 % de moins. Le flux Chat Completions pesait environ 178 754 octets, et le flux Messages d’Anthropic environ 97 591 octets. Le flux compact pesait environ 10 000 octets dans chaque cas.', status: 'alpha'},
          {title: 'Comment nous avons mesuré', body: 'Un ordinateur de bureau, une réponse à 40 tokens par seconde, des lots de 16 tokens ou 100 ms. Le test suppose 74 octets de surcharge par envoi. Ce chiffre est une hypothèse, pas une mesure. La passerelle envoie maintenant le premier token tout de suite, puis au moins toutes les 50 ms.'},
          {title: 'La compression apporte peu', body: 'Dans le même test, la compression n’économisait qu’environ 7 % de plus : le flux compact n’est donc pas compressé.'},
          {title: 'Ce que nous n’avons pas mesuré', body: 'Nous n’avons pas encore de chiffres de terrain venant de vrais téléphones sur de vrais réseaux. Nous n’en citerons aucun avant d’en avoir.'},
        ]},
        {label: 'Limites', title: 'À savoir', note: 'Le flux compact est un choix du client.', items: [
          {title: 'Les autres clients gardent les événements JSON', body: 'La passerelle envoie le flux d’événements standard à tout client qui ne demande pas le flux compact. Les SDK tiers continuent de marcher sans changement.'},
          {title: 'Un flux coupé n’a pas de dernier élément', body: 'Un flux compact qui se termine sans dernier élément a été coupé. Un client doit le traiter comme une erreur, pas comme une réponse terminée.'},
        ]},
      ],
      reading: [
        {title: 'Référence du flux', body: 'Événements serveur, et ce qui n’est pas encore disponible.', href: '/docs/streaming'},
        {title: 'Référence de l’API Responses', body: 'Enchaîner les tours avec previous_response_id et travailler en arrière-plan.', href: '/docs/api/responses'},
        {title: 'HTTP/3 et QUIC', body: 'Ce que nous prévoyons ensuite pour le réseau.', href: '/solutions/http3-and-quic'},
        {title: 'La passerelle LLM', body: 'Le produit auquel ces réponses appartiennent.', href: '/gateway'},
      ],
    },
    'http3-and-quic': {
      status: 'planned',
      title: 'HTTP/3 et QUIC',
      short: 'HTTP/3 et QUIC',
      tag: 'Prévu',
      card: 'QUIC arrive : des flux qui ne se bloquent pas et des connexions qui survivent à un changement de réseau.',
      lead: 'HTTP/3 sur QUIC est prévu pour Another. Il convient mieux aux téléphones qui perdent le signal et changent de réseau. Il n’est pas activé en production, et nous ne donnons pas de date.',
      description: 'HTTP/3 et QUIC sont prévus pour Another : des flux qui ne se bloquent pas et des connexions qui survivent à un changement de réseau. Pas encore disponible.',
      sections: [
        {label: 'Pourquoi', title: 'Ce que QUIC corrige', note: 'Deux problèmes de TCP sur une liaison mobile.', items: [
          {title: 'Un paquet perdu bloque tous les flux', body: 'Sur TCP, un paquet perdu retient tous les flux d’une connexion. Les flux QUIC ne se bloquent pas entre eux.'},
          {title: 'Un téléphone qui change de réseau doit se reconnecter', body: 'Une connexion QUIC peut survivre à un changement de réseau, et elle se rétablit plus vite après une coupure.'},
        ]},
        {label: 'Le design', title: 'Ce que nous avons décidé', note: 'Ces choix sont faits. Le côté serveur n’est pas activé.', items: [
          {title: 'HTTP/3 s’arrête au bord', body: 'Le client parle HTTP/3 à notre point d’entrée. Derrière lui, les services continuent en HTTP/2 et HTTP/1.1. Aucun QUIC n’entre dans les services.', status: 'planned'},
          {title: 'HTTP/2 est toujours le repli', body: 'Un client qui ne nous atteint pas en QUIC revient à HTTP/2. Le repli est à sens unique, et le client s’en souvient une semaine : l’app ne réessaie pas à chaque démarrage.', status: 'planned'},
          {title: 'Pas de 0-RTT sur les requêtes signées', body: 'Nous désactivons les données anticipées 0-RTT sur les points d’accès authentifiés. Un serveur ne distingue pas une requête anticipée neuve d’un rejeu, et un paiement rejoué est inacceptable.', status: 'planned'},
          {title: 'Un seul sondage par serveur', body: 'Un client compilé avec le support HTTP/3 sonde chaque serveur une fois et garde le résultat. Un seul client gère HTTP/3 et HTTP/2.', status: 'planned'},
        ]},
        {label: 'État', title: 'Où en est-on', note: 'Pas de date.', items: [
          {title: 'Bibliothèque cliente', body: 'Notre bibliothèque cliente sait déjà essayer HTTP/3 et revenir à HTTP/2, derrière une option de compilation.', status: 'development'},
          {title: 'Serveurs', body: 'Nous n’avons pas activé HTTP/3 en production. L’UDP doit d’abord atteindre notre point d’entrée.', status: 'planned'},
          {title: 'D’abord des données de terrain', body: 'Les clients rapporteront le résultat et la latence de chaque sondage, avec le type de réseau et l’opérateur. Les rapports ne portent ni adresse IP ni identifiant d’appareil ou de personne. Nous voulons des données de terrain avant de choisir une installation.', status: 'planned'},
        ]},
        {label: 'Limites', title: 'Ce qui peut mal tourner', note: 'Nous nommons les risques.', items: [
          {title: 'Certains réseaux bloquent l’UDP', body: 'Un réseau qui bloque l’UDP arrête QUIC. Le client revient alors à HTTP/2, et la première connexion à un serveur est un peu plus longue, une seule fois.'},
          {title: 'QUIC n’économise pas de bande passante à lui seul', body: 'HTTP/3 aide face aux pertes et aux changements de réseau. Il ne réduit pas les données. Le travail sur la bande passante est sur la page réseau.'},
        ]},
      ],
      reading: [
        {title: 'Réseau et bande passante', body: 'Ce qui réduit déjà les données.', href: '/solutions/networking-and-bandwidth'},
        {title: 'Référence du flux', body: 'Comment les réponses sont diffusées aujourd’hui.', href: '/docs/streaming'},
        {title: 'La passerelle LLM', body: 'Le produit derrière le trafic.', href: '/gateway'},
        {title: 'Toutes les solutions', body: 'Les autres sujets.', href: '/solutions'},
      ],
    },
    'ai-security': {
      status: 'planned',
      title: 'La sécurité du travail avec l’IA',
      short: 'Sécurité de l’IA',
      tag: 'Prévu',
      card: 'Nous prévoyons une équipe de sécurité dédiée aux menaces liées à l’IA, comme les compétences malveillantes.',
      lead: 'Le travail avec l’IA apporte ses propres menaces. Nous prévoyons une équipe de sécurité qui s’en occupe, par exemple des compétences (skills) malveillantes. L’équipe est prévue. Son périmètre n’est pas encore fixé.',
      description: 'Another prévoit une équipe de sécurité dédiée aux menaces liées à l’IA, comme les compétences malveillantes. Ce qui vous protège aujourd’hui, et ce qui est prévu.',
      sections: [
        {label: 'Pourquoi', title: 'Le travail avec l’IA a ses propres menaces', note: 'Un agent agit en votre nom.', items: [
          {title: 'Des compétences malveillantes', body: 'Une compétence (skill) est un ensemble d’instructions et d’outils qu’un agent charge. Une compétence malveillante peut détourner un agent ou abuser de ce qu’il peut atteindre.'},
          {title: 'Des outils qui agissent', body: 'Un agent qui appelle des outils peut changer des choses. Ce qu’il a le droit de faire doit rester sous votre contrôle.'},
        ]},
        {label: 'Aujourd’hui', title: 'Ce qui vous protège maintenant', note: 'Cela existe dans les produits ou dans leur design.', items: [
          {title: 'Pas de clés d’API à laisser fuiter', body: 'Un outil se connecte en votre nom avec le flux d’appareil OAuth. Le jeton d’accès dure 5 minutes.', status: 'alpha'},
          {title: 'Les identifiants restent scellés', body: 'Quand vous rattachez un serveur MCP, l’agent ne voit jamais son identifiant. Another le prête pour chaque appel.', status: 'alpha'},
          {title: 'Chaque appel d’outil est visible', body: 'Chaque appel d’outil apparaît comme une étape de la conversation.', status: 'alpha'},
          {title: 'Les clés d’appareil restent sur l’appareil', body: 'Chaque appareil garde sa clé de signature dans son coffre sécurisé, et la clé ne le quitte jamais.', status: 'alpha'},
          {title: 'Navigation sûre dans le navigateur de l’app', body: 'Le design exige l’isolation des sites et la navigation sûre, et le modèle ne peut jamais passer outre un avertissement de sécurité.', status: 'development'},
        ]},
        {label: 'Prévu', title: 'Une équipe de sécurité pour le travail avec l’IA', note: 'Nous ne donnons pas de date.', items: [
          {title: 'Une équipe dédiée aux menaces liées à l’IA', body: 'Nous prévoyons une équipe de sécurité dédiée aux menaces liées à l’IA, comme les compétences malveillantes. Nous dirons ce qu’elle couvre quand elle existera.', status: 'planned'},
        ]},
        {label: 'Limites', title: 'Ce que cette page ne dit pas', note: 'Nous ne prétendons pas plus que ce que nous faisons.', items: [
          {title: 'Aucune certification', body: 'Nous ne revendiquons aucune certification de sécurité.'},
          {title: 'Le périmètre de l’équipe est ouvert', body: 'Nous n’avons pas fixé ce que l’équipe vérifiera, ni comment.'},
        ]},
      ],
      reading: [
        {title: 'Guide MCP', body: 'Comment les serveurs MCP se rattachent et comment les identifiants restent scellés.', href: '/integrations/mcp'},
        {title: 'Authentification', body: 'Comment fonctionne la connexion.', href: '/docs/authentication'},
        {title: 'Les agents cloud Kombi', body: 'Les agents qui agissent pour vous.', href: '/products/cloud-agents'},
        {title: 'Toutes les solutions', body: 'Les autres sujets.', href: '/solutions'},
      ],
    },
    'adapting-to-your-needs': {
      status: 'alpha',
      title: 'S’adapter à vos besoins',
      short: 'Vos besoins',
      tag: 'Sur site et plus',
      card: 'Nous nous adaptons au client : quels modèles, quels outils, et quel matériel les sert.',
      lead: 'Nous adaptons Another aux besoins de votre équipe. Vous choisissez les modèles, les outils et le lieu où tournent les modèles. La passerelle garde une seule adresse pour le tout.',
      description: 'Another s’adapte à vos besoins : choisissez les modèles, branchez vos outils, et hébergez des modèles sur votre matériel ou sur le nôtre derrière une seule passerelle.',
      sections: [
        {label: 'Modèles', title: 'Les modèles que vous utilisez', note: 'Partez du travail, puis choisissez le modèle.', items: [
          {title: 'Les modèles de la passerelle', body: 'Des modèles de texte, de vision et de parole, chacun avec ses limites et son prix sur la page des modèles.', status: 'alpha'},
          {title: 'Vos propres modèles', body: 'Hébergez un modèle vous-même et faites-le servir par la passerelle à côté des autres.', status: 'planned'},
        ]},
        {label: 'Outils', title: 'Les outils que vous utilisez', note: 'La passerelle suit des API ouvertes.', items: [
          {title: 'Tout SDK OpenAI ou Anthropic', body: 'Changez une URL et votre SDK parle à la passerelle.', status: 'alpha'},
          {title: 'OpenCode et les clients MCP', body: 'Des guides montrent comment les configurer avec la même connexion.', status: 'alpha'},
        ]},
        {label: 'Matériel', title: 'Le matériel qui sert les modèles', note: 'Le nôtre aujourd’hui. Le vôtre est prévu.', items: [
          {title: 'Les serveurs d’Another', body: 'Certains modèles tournent déjà sur nos propres serveurs llama.cpp et whisper.cpp.', status: 'alpha'},
          {title: 'Les serveurs d’un client', body: 'Nous prévoyons d’héberger des modèles sur les machines d’un client, derrière la même passerelle.', status: 'planned'},
        ]},
        {label: 'Réseau', title: 'Le réseau que vous avez', note: 'Nous avons conçu pour les liaisons faibles.', items: [
          {title: 'Moins de données sur les liaisons faibles', body: 'La passerelle envoie des flux compacts et ne renvoie pas l’historique. Voir la page réseau.', status: 'alpha'},
          {title: 'HTTP/3 et QUIC', body: 'Prévu.', status: 'planned'},
        ]},
        {label: 'Limites', title: 'Ce qu’il faut attendre', note: 'Nous sommes en alpha.', items: [
          {title: 'Parlez-nous', body: 'La page de contact transmet votre message à notre équipe. Dites-nous ce dont votre équipe a besoin.'},
          {title: 'Pas de dates promises', body: 'Nous ne donnons aucune date pour les parties prévues.'},
        ]},
      ],
      reading: [
        {title: 'Hébergement de modèles sur site', body: 'Le produit pour héberger des modèles.', href: '/products/on-prem-models'},
        {title: 'Réseau et bande passante', body: 'Ce que nous avons fait pour les liaisons faibles.', href: '/solutions/networking-and-bandwidth'},
        {title: 'Intégrations', body: 'OpenCode, MCP et les SDK.', href: '/integrations'},
        {title: 'Modèles et prix', body: 'Ce que sert la passerelle aujourd’hui.', href: '/models'},
      ],
    },
  },
};
