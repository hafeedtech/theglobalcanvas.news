import { Equal } from 'effect'

import { archive } from './archive'
import type { Article, Edition } from './domain'
import { bundled } from './languages'

type Reading = readonly [title: string, ...paragraphs: string[]]
// Display translations of the supplied reading notes. Evidence remains
// in the original language, including after an export or a change of layout.
const notes: Readonly<Record<string, readonly Reading[]>> = {
  en: [
    [
      'The world’s glaciers lost 450 billion tonnes of ice in 2024',
      'For the third year in a row, all 19 glacier regions monitored worldwide lost ice, according to the World Meteorological Organization.',
      'The loss reached 450 billion tonnes in the 2024 hydrological year alone. It was the fourth largest annual loss since observations began. These figures exclude the ice sheets of Greenland and Antarctica.',
      'Cumulative losses since 1975 exceed 9 000 billion tonnes. The effects extend beyond the mountains. Snow and ice feed rivers that communities downstream depend on.',
      'To understand the trend, an international team combined field measurements with satellite observations from 2000 to 2023. The study, published in Nature, covers a different period from the WMO’s annual assessment.',
    ],
    [
      'The European Union’s AI Act enters into force',
      'The European regulation on artificial intelligence came into force on 1 August 2024. The obligations vary according to the risk of each use.',
      'A spam filter and a tool for screening job applications fall into different categories. For the latter, the European Commission lists data quality and human oversight among the requirements.',
      'Transparency also matters in everyday interactions. People should know when they are talking to a machine.',
    ],
    [
      'Solar power drives record growth in renewable energy',
      'Solar power alone accounted for 452 gigawatts of the 585 gigawatts of renewable electricity capacity added worldwide in 2024.',
      'Wind power added another 113 gigawatts, according to the International Renewable Energy Agency. Across all technologies, global renewable capacity grew by 15.1% in a year.',
      'These figures describe installed capacity. Calculating the electricity actually generated would also require knowing how long the plants ran and at what power.',
    ],
    [
      'Thousands of galaxies in the James Webb telescope’s first deep field',
      'The James Webb telescope’s infrared camera needed 12.5 hours of exposure for its first deep field. Thousands of galaxies share this tiny patch of sky.',
      'Some of the brightest points are much closer. The stars surrounded by long spikes belong to our own galaxy. The shape of these rays comes from the design of the telescope’s mirror.',
      'The bright arcs have a different origin. The mass of a foreground cluster bends light from more distant galaxies. This gravitational lensing magnifies and distorts their images.',
    ],
    [
      'High seas treaty enters into force',
      'Adopted on 19 June 2023, the treaty on marine biodiversity beyond national jurisdiction came into force on 17 January 2026.',
      'Among other measures, the agreement sets out a common framework for creating marine protected areas in these waters. It also provides for assessing the potential effects of certain activities on the marine environment.',
      'Marine genetic resources are another part of the text. It addresses sharing the benefits of their use and the scientific resources available to countries.',
    ],
    [
      'The five African sites added to the World Heritage List in 2024',
      'In 2024 the World Heritage Committee added 26 properties to its list. This includes two major extensions to existing sites.',
      'Five entries are on the African continent. Two in South Africa concern places associated with Nelson Mandela and evidence of human occupation in the Pleistocene.',
      'The Royal Court of Tiébélé in Burkina Faso, highlands in Ethiopia and the historic town of Gedi in Kenya complete the African selection.',
    ],
    [
      'Antarctica, a continent reserved for peace and science',
      'The Antarctic Treaty was signed in Washington on 1 December 1959 by twelve countries. Their scientists had been working in and around Antarctica during the International Geophysical Year of 1957-1958. The treaty entered into force in 1961.',
      'The first principle fits in one sentence: only peaceful activities are allowed in Antarctica. The Treaty Secretariat lists it first among the important provisions, with a reference to Article I.',
      'Science comes next. Article II maintains freedom of scientific research and cooperation toward that end. Article III adds that scientific observations and results from Antarctica are exchanged and made freely available.',
      'The question of territory remained. Seven of the signatories had claims, some of which overlap: Argentina, Australia, Chile, France, Norway, New Zealand and the United Kingdom. Other countries recognise none of them. The United States and Russia, for their part, maintain a “basis of claim”.',
      'Article IV does not settle this disagreement. It freezes it. Nothing done while the Treaty is in force can be used to support or to contest a claim to sovereignty. No new claim may be made, and no existing claim may be enlarged.',
      'Compliance rests on a very broad right of inspection. Under Article VII, all areas of Antarctica, its stations, its installations and the equipment found there are open to inspection at any time. Other countries have joined the Treaty since 1961. At the end of 2026, the Secretariat counted 58 Parties in all.',
      'Another text supplements the Treaty. The Protocol on Environmental Protection was signed in Madrid on 4 October 1991 and entered into force in 1998. It designates Antarctica as a natural reserve devoted to peace and science.',
      'Its Article 7 prohibits all activities relating to mineral resources, except scientific research. This ban can be removed or changed only if a binding legal regime on such activities is in force. Creating such a regime would require consensus.',
      'It is sometimes said that the Protocol expires in 2048. The Secretariat calls this a misinterpretation: neither the Protocol nor the Treaty has an expiry date. For fifty years from 1998, the Protocol can be changed only with the unanimous agreement of the Consultative Parties. From 2048, any one of them may call a conference to review how it works.',
      'The Protocol has six annexes. It also created the Committee for Environmental Protection, an advisory body that meets every year. The committee gives advice and makes recommendations on how the text is applied.',
    ],
    [
      'Inflation, or how rising prices are measured',
      'Inflation means that prices are rising across the board, not just for a few goods and services. Each euro then buys less than before. For the European Central Bank, inflation gradually erodes the value of money in this way.',
      'To measure it, the goods and services that households consume over a year are gathered in a “basket”. It contains everyday purchases such as food, newspapers and petrol, durable goods such as clothing, computers and washing machines, and services such as hairdressing, insurance and rent.',
      'Not every product counts equally. The effect of a price change depends on how much households spend on the product on average. In the ECB’s example, coffee, tea and cocoa together account for 0.4% of the basket. Petrol, other fuels and lubricants account for 4.6%.',
      'In the euro area the indicator is called the Harmonised Index of Consumer Prices, or HICP. “Harmonised” means that all the countries of the European Union follow the same method. Before the euro, each country measured inflation with its own procedures.',
      'Millions of prices are collected every month. The index covers around 700 goods and services on average. Each national statistical institute calculates the index for its country and sends its figures to Eurostat, which then calculates the HICP for the euro area as a whole.',
      'The annual inflation rate compares the total price of the basket in a given month with its price in the same month a year earlier. The ECB uses the example of a small basket of baguettes, cups of coffee, haircuts and a winter jacket. It costs 850 euros in the reference year and 875 euros a year later. The index rises from 100 to 102.9, which is an inflation rate of 2.9%.',
      'The ECB’s task is to maintain price stability. It aims for inflation that is low, stable and predictable, at a rate of 2% over the medium term. Even at that pace the effect adds up: after ten years, prices would have risen by well over 20%.',
      'Surveys show that consumers often feel inflation is higher than the indices indicate. The ECB cites several explanations drawn from academic studies. People notice price rises more than stable or falling prices. They pay more attention to regular purchases than to occasional purchases and direct debits.',
      'The index is based on a basket that is representative of all households, while every household has its own spending. Those whose prices rise more than the average are probably more aware of it. The index does not yet include the costs of owning a home. Following its strategy review of 2021, the ECB’s Governing Council came out in favour of including them, a long-term project that Eurostat is working on.',
    ],
    [
      'How a vaccine trains the immune system',
      'A pathogen is a bacterium, virus, parasite or fungus that can cause disease. The body first puts up physical barriers: skin, mucus and cilia, the microscopic hairs that move debris away from the lungs. When a pathogen manages to infect the body all the same, the immune system goes into action.',
      'Every pathogen carries components of its own. The World Health Organization uses the word antigen for the part that causes antibodies to form. It compares antibodies to soldiers, each trained to recognise one particular antigen. The body has thousands of different kinds.',
      'When the body meets an antigen for the first time, the immune system takes time to respond and to produce the right antibodies. In the meantime the person may fall ill. Antibodies against one pathogen generally do not protect against another, unless the two are very similar.',
      'The body then keeps a memory of that encounter. Along with the antibodies, it creates memory cells that stay alive after the pathogen has been eliminated. If the same pathogen returns, the response is much faster and more effective than the first time.',
      'A vaccine brings about this learning without the disease. It contains weakened or inactive parts of an organism, which trigger an immune response. Newer vaccines contain instead the blueprint that lets the body produce the antigen itself. In both cases, the version received does not cause the disease, but it prepares the body to respond as it would to the actual pathogen.',
      'Some vaccines require several doses, given weeks or months apart. This is sometimes needed to produce long-lived antibodies and to form memory cells.',
      'Not everyone can be vaccinated. Some people may be unable to receive certain vaccines, when a condition such as cancer or HIV weakens their immune system or when they have severe allergies to some vaccine components. Living among vaccinated people can still protect them. The more people are vaccinated, the less likely it is that those whom vaccines cannot protect will be exposed to dangerous pathogens. The WHO calls this herd immunity.',
      'The WHO also points out the limits of this protection. No single vaccine provides total protection. Nor does herd immunity fully protect people who cannot be vaccinated, even though it gives them considerable protection.',
      'The history of polio shows what vaccination can change. In the early 1900s the disease was present all over the world and paralysed hundreds of thousands of people every year. Two effective vaccines were then developed. In the 1980s countries joined forces to eradicate it, and the African continent was certified polio-free in August 2020.',
    ],
    [
      'How the Web was born in a physics laboratory',
      'The World Wide Web was invented in 1989 by Tim Berners-Lee, a British scientist working at CERN. It met a specific need: letting researchers in universities and institutes around the world share their information automatically.',
      'CERN brings together a community of more than 17 000 scientists from over 100 countries, according to the laboratory. Most of them work in their home countries and spend only part of their time on site. The basic idea was to merge computers, data networks and hypertext into a global information system that was powerful and easy to use.',
      'Tim Berners-Lee wrote a first proposal in March 1989. Together with the Belgian engineer Robert Cailliau, he turned it into a formal proposal in November 1990. The document describes a hypertext project called “WorldWideWeb”, in which a “web” of documents can be viewed by “browsers”.',
      'By the end of 1990 the first server and the first browser were running at CERN, on a NeXT computer. A handwritten label asked that the machine not be switched off. The first website, info.cern.ch, presented the project itself: a description of hypertext, technical details for setting up a server and links to other servers as they appeared.',
      'Few users had access to NeXT computers. A student on a work placement at CERN, Nicola Pellow, therefore wrote a simpler “line-mode” browser that could run on any system. In 1991 Tim Berners-Lee released his software, and in August he announced it on Internet newsgroups. Interest in the project then spread around the world.',
      'The first servers were all in European physics laboratories. The first server in the United States came online in December 1991, again in a particle physics laboratory, SLAC, in California. The small team at CERN could not develop everything alone. Tim Berners-Lee made an appeal over the Internet, and other developers wrote their own browsers.',
      'Early in 1993 a centre at the University of Illinois, NCSA, released a first version of the Mosaic browser, soon available for PC and Macintosh. These user-friendly browsers had an immediate effect on the spread of the Web. On 30 April 1993, CERN made the source code of WorldWideWeb available on a royalty-free basis, making it free software. By late 1993 there were more than 500 known servers, and the Web accounted for 1% of Internet traffic.',
      'The first international conference on the Web was held at CERN in May 1994, with 380 participants. By the end of that year the Web had 10 000 servers, 2 000 of them commercial, and 10 million users.',
      'One point was essential: the Web had to remain an open standard that nobody could lock into a proprietary system. In 1994 Tim Berners-Lee left CERN for MIT, where he founded the World Wide Web Consortium, W3C. CERN decided that further development went beyond its primary mission. In April 1995 the French institute Inria became the consortium’s first European host.',
    ],
    [
      'Plate tectonics, or why the continents move',
      'According to the theory of plate tectonics, the Earth’s outermost layer is broken into a dozen or more plates, large and small. They move relative to one another, riding on hotter, more mobile material. For the United States Geological Survey, which devoted the book This Dynamic Earth to it in 1996, the theory has unified the study of the Earth, from palaeontology to seismology.',
      'The idea that the continents have not always been where they are now is an old one. The map maker Abraham Ortelius suggested it as early as 1596. It became a scientific theory in 1912, with two articles by a 32-year-old German meteorologist, Alfred Wegener. He argued that a supercontinent, Pangaea, began to break up about 200 million years ago.',
      'Wegener relied on the fit between the coasts of South America and Africa, and on identical plant and animal fossils found on both sides of the Atlantic. He also pointed to climate: fossils of tropical plants have been found in Antarctica, in the form of coal deposits.',
      'His theory was poorly received. It could not answer his critics’ question: what forces could move such masses of rock over such distances? Wegener froze to death in 1930 during an expedition across the Greenland ice cap, without having convinced the scientific community.',
      'The debate resumed in the 1950s with the exploration of the oceans. An immense chain of underwater mountains was discovered, the mid-ocean ridge, more than 50 000 km long. The rocks of the sea floor also show stripes of alternating magnetisation on either side of the ridge. They recorded the reversals of the Earth’s magnetic field.',
      'One hypothesis ties these observations together: seafloor spreading. Magma rises along the ridges and forms new crust, which gradually moves away from them. Cores drilled by the ship Glomar Challenger, which set out in 1968 on a year-long expedition, provided the decisive evidence of this spreading. The geologist Harry Hess had drawn the consequence: if crust is created in one place, it must disappear elsewhere. Old oceanic crust sinks into the trenches, the very deep, narrow canyons along the rim of the Pacific.',
      'The book distinguishes several types of boundary between plates. At divergent boundaries, plates pull apart and crust is formed. At convergent boundaries, one plate dives under another and crust is destroyed. At transform boundaries, plates slide past each other and crust is neither created nor destroyed. The San Andreas fault in California, about 1 300 km long, is an example visible on land.',
      'These movements are slow. The Mid-Atlantic Ridge spreads by about 2.5 centimetres a year on average. Over millions of years that is enough to form an ocean: the Atlantic began as a narrow inlet. The East Pacific Rise near Easter Island exceeds 15 centimetres a year. Such speeds are also measured from space, with techniques such as GPS.',
      'When two continents meet, neither dives under the other: the crust buckles and is pushed upward. The collision of India with Asia 50 million years ago gave rise to the Himalayas and the Tibetan Plateau in this way. Most of their growth took place in the past ten million years. The Tibetan Plateau lies at an average elevation of about 4 600 m.',
      'Plate boundaries are also where earthquakes and volcanoes are concentrated. The book acknowledges that aspects of the theory are still debated. One of the main open questions is the very one Wegener failed to resolve: the nature of the forces that drive the plates.',
    ],
    [
      'Petra, the caravan city carved in sandstone',
      'Petra lies in Jordan, between the Red Sea and the Dead Sea. Inhabited since prehistoric times, it was the capital of the Nabataeans. The city is half built and half carved into the rock, among red sandstone mountains riddled with passages and gorges.',
      'Petra was a caravan city. In Hellenistic and Roman times, it became a major centre for the trade in the incense of Arabia, the silks of China and the spices of India. It formed a crossroads between Arabia, Egypt and Syria-Phoenicia.',
      'The way in is the Siq, a natural, winding cleft in the cliff that is the main approach from the east. Facing it stand temples and tombs carved into the rock face. UNESCO sees them as the masterpieces of a lost city that has fascinated visitors since the early nineteenth century.',
      'Among them are the so-called royal tombs, the Khasneh, the Urn Tomb, the Palace Tomb and the Corinthian Tomb, as well as the Deir, the “monastery”. Their façades blend Hellenistic architecture with the Nabataean tradition of rock-cut tombs. For UNESCO, this blend bears witness to a meeting of East and West at the turn of the first millennium AD.',
      'None of this would have existed without water. The region is largely arid. The Nabataeans built channels, tunnels and diversion dams, linked to a vast network of cisterns and reservoirs that held the seasonal rains. This system made extensive settlement of this arid area possible in the Nabataean, Roman and Byzantine periods.',
      'The site bears the marks of other periods. It includes a Neolithic settlement at Beidha, copper mines dating from the fourth millennium BC, a colonnaded street and a theatre from the Graeco-Roman town, a Byzantine church created in the Urn Tomb and former Crusader fortresses. The Nabataean civilisation itself flourished from the fourth century BC to the first century AD.',
      'Petra has been on the World Heritage List since 1985. The property covers 26 171 hectares, and its boundaries coincide with those of the Petra National Park.',
      'The site is vulnerable. The monuments suffer constant erosion from wind and rain. They are exposed to flash floods of the Wadi Musa, which inundate the Siq when the Nabataean diversion system is not maintained. Added to this is the pressure of tourism, which has grown considerably since the inscription and is concentrated in narrow passages such as the Siq.',
      'Protecting ancient sites is the responsibility of Jordan’s Department of Antiquities. In the long term, UNESCO sees a need for management that protects the site from visitor pressure while making tourism a resource for the region.',
    ],
  ],
  es: [
    [
      'Los glaciares del mundo perdieron 450 mil millones de toneladas de hielo en 2024',
      'Por tercer año consecutivo, las 19 regiones glaciares observadas en el mundo perdieron hielo, según la Organización Meteorológica Mundial.',
      'Solo en el año hidrológico 2024, la pérdida alcanzó los 450 mil millones de toneladas. Es la cuarta mayor pérdida anual desde que comenzaron las observaciones. El balance no incluye los mantos de hielo de Groenlandia y la Antártida.',
      'Desde 1975, la pérdida acumulada supera los 9 000 mil millones de toneladas. Las consecuencias se extienden más allá de las cumbres. La nieve y el hielo alimentan ríos de los que dependen las poblaciones situadas aguas abajo.',
      'Para entender la tendencia, un equipo internacional combinó mediciones sobre el terreno con observaciones por satélite de 2000 a 2023. El estudio, publicado en Nature, abarca un periodo distinto al del balance anual de la OMM.',
    ],
    [
      'Entra en vigor el reglamento europeo de inteligencia artificial',
      'El reglamento europeo de inteligencia artificial entró en vigor el 1 de agosto de 2024. Las obligaciones varían según el riesgo de cada uso.',
      'Un filtro de correo no deseado y una herramienta de selección de candidaturas pertenecen a categorías distintas. Para la segunda, la Comisión Europea menciona la calidad de los datos y la supervisión humana entre los requisitos.',
      'La transparencia también afecta a las conversaciones cotidianas. El objetivo es que quien dialogue con una máquina pueda saberlo.',
    ],
    [
      'La energía solar impulsa el crecimiento récord de las renovables',
      'De los 585 gigavatios de capacidad eléctrica renovable añadidos en el mundo en 2024, la energía solar aportó por sí sola 452 gigavatios.',
      'Según la Agencia Internacional de Energías Renovables, la energía eólica añadió otros 113 gigavatios. En conjunto, la capacidad renovable mundial creció un 15,1 % en un año.',
      'Estas cifras describen la potencia instalada. Para conocer la electricidad que se produjo realmente habría que saber también cuánto tiempo funcionaron las instalaciones y a qué potencia.',
    ],
    [
      'Miles de galaxias en el primer campo profundo del James Webb',
      'La cámara infrarroja del telescopio James Webb necesitó 12,5 horas de exposición para captar su primer campo profundo. Miles de galaxias comparten esta pequeña zona del cielo.',
      'Algunos de los puntos más brillantes están mucho más cerca. Las estrellas rodeadas de grandes picos pertenecen a nuestra propia galaxia. La forma de esos rayos se debe al diseño del espejo del telescopio.',
      'Los arcos luminosos tienen otro origen. La masa de un cúmulo situado en primer plano desvía la luz de galaxias más lejanas. Este efecto de lente gravitatoria amplía y deforma su imagen.',
    ],
    [
      'Entra en vigor el tratado de alta mar',
      'Adoptado el 19 de junio de 2023, el tratado sobre la biodiversidad marina fuera de la jurisdicción nacional entró en vigor el 17 de enero de 2026.',
      'El acuerdo prevé un marco común para crear áreas marinas protegidas en estas aguas. También regula la evaluación de los posibles efectos de determinadas actividades en el medio marino.',
      'Otro apartado aborda los recursos genéticos marinos. El texto trata el reparto de los beneficios derivados de su uso y los medios científicos de los que disponen los países.',
    ],
    [
      'Los cinco sitios africanos inscritos en el Patrimonio Mundial en 2024',
      'En 2024, el Comité del Patrimonio Mundial añadió 26 bienes a su lista. El total incluye dos ampliaciones importantes de sitios existentes.',
      'Cinco inscripciones corresponden al continente africano. En Sudáfrica, dos están dedicadas a lugares de memoria de Nelson Mandela y a vestigios de ocupación humana del Pleistoceno.',
      'La Corte Real de Tiébélé en Burkina Faso, las tierras altas de Etiopía y la ciudad histórica de Gedi en Kenia completan la selección africana.',
    ],
    [
      'La Antártida, un continente reservado a la paz y a la ciencia',
      'El Tratado Antártico fue firmado en Washington el 1 de diciembre de 1959 por doce países. Sus científicos habían trabajado en la Antártida y sus alrededores durante el Año Geofísico Internacional 1957-1958. El texto entró en vigor en 1961.',
      'El primer principio cabe en una frase: en la Antártida solo se permiten las actividades pacíficas. La Secretaría del Tratado lo cita en primer lugar entre las disposiciones importantes, con la referencia al artículo I.',
      'La ciencia viene justo después. El artículo II mantiene la libertad de investigación científica y la cooperación con ese fin. El artículo III añade que las observaciones y los resultados científicos obtenidos en la Antártida se intercambian y se ponen libremente a disposición.',
      'Quedaba la cuestión de los territorios. Siete de los signatarios tenían reclamaciones, que a veces se superponen: Argentina, Australia, Chile, Francia, Noruega, Nueva Zelanda y el Reino Unido. Otros países no reconocen ninguna. Estados Unidos y Rusia, por su parte, consideran que tienen «fundamentos para reclamar».',
      'El artículo IV no resuelve este desacuerdo: lo congela. Nada de lo que se haga mientras el Tratado esté en vigor puede servir para apoyar o impugnar una reclamación de soberanía. No puede presentarse ninguna reclamación nueva ni ampliarse una ya existente.',
      'El respeto de estas reglas descansa en un derecho de inspección muy amplio. Según el artículo VII, todas las regiones de la Antártida, las estaciones, las instalaciones y el equipo que allí se encuentra están abiertos a la inspección en todo momento. Otros países se han adherido al Tratado desde 1961. A finales de 2026, la Secretaría contaba 58 Partes en total.',
      'Otro texto completa el Tratado. El Protocolo sobre Protección del Medio Ambiente se firmó en Madrid el 4 de octubre de 1991 y entró en vigor en 1998. Designa a la Antártida como reserva natural consagrada a la paz y a la ciencia.',
      'Su artículo 7 prohíbe todas las actividades relacionadas con los recursos minerales, salvo la investigación científica. Esta prohibición solo puede suprimirse o modificarse si está en vigor un régimen jurídico vinculante sobre esas actividades. Crear un régimen así exigiría un consenso.',
      'A veces se lee que el Protocolo expira en 2048. La Secretaría habla de una interpretación errónea: ni el Protocolo ni el Tratado tienen fecha de expiración. Durante cincuenta años a partir de 1998, el Protocolo solo puede modificarse con el acuerdo unánime de las Partes Consultivas. A partir de 2048, cualquiera de ellas podrá convocar una conferencia para examinar su funcionamiento.',
      'El Protocolo tiene seis anexos. También creó el Comité para la Protección del Medio Ambiente, un órgano consultivo que se reúne todos los años. Este comité asesora y formula recomendaciones sobre la aplicación del texto.',
    ],
    [
      'La inflación, o cómo se mide la subida de los precios',
      'Se habla de inflación cuando los precios suben de forma generalizada, y no solo los de unos pocos bienes y servicios. Cada euro permite entonces comprar menos que antes. Para el Banco Central Europeo, la inflación erosiona así poco a poco el valor del dinero.',
      'Para medirla, se reúnen en una «cesta» los bienes y servicios que consumen los hogares a lo largo de un año. En ella hay compras cotidianas como los alimentos, los periódicos o la gasolina, bienes duraderos como la ropa, los ordenadores o las lavadoras, y servicios como la peluquería, los seguros o los alquileres.',
      'No todos los productos pesan lo mismo en el cálculo. El efecto de una variación de precio depende del importe medio que los hogares dedican al producto. En el ejemplo del BCE, el café, el té y el cacao suponen en conjunto el 0,4 % de la cesta. La gasolina, los demás carburantes y los lubricantes representan el 4,6 %.',
      'En la zona del euro, el indicador se llama índice armonizado de precios de consumo, o IAPC. «Armonizado» significa que todos los países de la Unión Europea siguen el mismo método. Antes del euro, cada país medía la inflación con sus propios procedimientos.',
      'Cada mes se recogen millones de precios. El índice abarca, en promedio, unos 700 bienes y servicios. Cada instituto nacional de estadística calcula el índice de su país y transmite sus cifras a Eurostat, que calcula después el IAPC del conjunto de la zona del euro.',
      'La tasa de inflación anual compara el precio total de la cesta en un mes determinado con el del mismo mes del año anterior. El BCE pone el ejemplo de una pequeña cesta compuesta por barras de pan, tazas de café, cortes de pelo y una chaqueta de invierno. Cuesta 850 euros en el año de referencia y 875 euros un año después. El índice pasa de 100 a 102,9, es decir, una inflación del 2,9 %.',
      'La misión del BCE es mantener la estabilidad de precios. Aspira a una inflación baja, estable y previsible, a una tasa del 2 % a medio plazo. Incluso a ese ritmo, el efecto se acumula: al cabo de diez años, los precios habrían subido mucho más de un 20 %.',
      'Las encuestas muestran que los consumidores suelen percibir una inflación más alta que la de los índices. El BCE cita varias explicaciones procedentes de estudios académicos. Se notan más las subidas que los precios estables o a la baja. Se presta más atención a las compras habituales que a las ocasionales y a los pagos domiciliados.',
      'El índice se basa en una cesta representativa del conjunto de los hogares, mientras que cada hogar tiene sus propios gastos. Aquellos cuyos precios suben más que la media probablemente son más conscientes de ello. El índice todavía no incluye los costes asociados a la propiedad de una vivienda. Tras su revisión estratégica de 2021, el Consejo de Gobierno del BCE se pronunció a favor de incluirlos, un proyecto a largo plazo en el que trabaja Eurostat.',
    ],
    [
      'Cómo entrena una vacuna al sistema inmunitario',
      'Un agente patógeno es una bacteria, un virus, un parásito o un hongo capaz de provocar una enfermedad. El cuerpo le opone primero barreras físicas: la piel, el moco y los cilios, esos pelos microscópicos que alejan los residuos de los pulmones. Cuando un patógeno logra infectar el organismo a pesar de todo, el sistema inmunitario entra en acción.',
      'Cada patógeno lleva elementos que le son propios. La Organización Mundial de la Salud llama antígeno a la parte que provoca la formación de anticuerpos. Compara los anticuerpos con soldados, cada uno entrenado para reconocer un antígeno concreto. El organismo cuenta con miles de tipos distintos.',
      'Cuando el cuerpo se encuentra con un antígeno por primera vez, el sistema inmunitario tarda en reaccionar y en producir los anticuerpos adecuados. Mientras tanto, la persona puede enfermar. Los anticuerpos dirigidos contra un patógeno no suelen proteger contra otro, salvo cuando los dos se parecen mucho.',
      'Después, el organismo guarda memoria de ese encuentro. Junto con los anticuerpos, crea células de memoria que siguen vivas tras la eliminación del patógeno. Si el mismo agente regresa, la respuesta es mucho más rápida y eficaz que la primera vez.',
      'Una vacuna provoca ese aprendizaje sin la enfermedad. Contiene elementos debilitados o inactivos de un organismo, que desencadenan una respuesta inmunitaria. Las vacunas más recientes contienen, en cambio, las instrucciones que permiten al organismo producir el antígeno por sí mismo. En ambos casos, la versión recibida no causa la enfermedad, pero prepara al cuerpo para reaccionar como lo haría ante el verdadero patógeno.',
      'Algunas vacunas requieren varias dosis, con semanas o meses de intervalo. A veces es necesario para producir anticuerpos de larga duración y formar células de memoria.',
      'No es posible vacunar a todo el mundo. Algunas personas pueden no estar en condiciones de recibir determinadas vacunas, cuando una afección como el cáncer o el VIH debilita su sistema inmunitario o cuando sufren alergias graves a algunos componentes. Vivir entre personas vacunadas puede, aun así, protegerlas. Cuantas más sean estas, menor es el riesgo de que quienes no pueden ser protegidos por las vacunas se expongan a patógenos peligrosos. La OMS lo llama inmunidad colectiva.',
      'La OMS también señala los límites de esta protección. Ninguna vacuna confiere por sí sola una protección total. La inmunidad colectiva tampoco protege por completo a quienes no pueden vacunarse, aunque les aporta una protección considerable.',
      'La historia de la poliomielitis muestra lo que la vacunación puede cambiar. A comienzos de la década de 1900, la enfermedad estaba presente en todo el mundo y paralizaba a cientos de miles de personas cada año. Después se desarrollaron dos vacunas eficaces. En la década de 1980, los países unieron sus esfuerzos para erradicarla, y el continente africano fue certificado libre de poliomielitis en agosto de 2020.',
    ],
    [
      'Cómo nació la Web en un laboratorio de física',
      'La World Wide Web fue inventada en 1989 por Tim Berners-Lee, un científico británico que trabajaba en el CERN. Respondía a una necesidad concreta: permitir que los investigadores de universidades e institutos de todo el mundo compartieran su información de forma automática.',
      'El CERN reúne a una comunidad de más de 17 000 científicos procedentes de más de 100 países, según el laboratorio. La mayoría trabaja en su propio país y solo pasa allí una parte de su tiempo. La idea inicial era unir los ordenadores, las redes de datos y el hipertexto en un sistema de información mundial, potente y fácil de usar.',
      'Tim Berners-Lee redactó una primera propuesta en marzo de 1989. Con el ingeniero belga Robert Cailliau, la convirtió en una propuesta formal en noviembre de 1990. El documento describe un proyecto de hipertexto llamado «WorldWideWeb», en el que una «telaraña» de documentos puede consultarse mediante «navegadores».',
      'A finales de 1990, el primer servidor y el primer navegador funcionaban en el CERN, en un ordenador NeXT. Una etiqueta escrita a mano pedía que no se apagara la máquina. El primer sitio, info.cern.ch, presentaba el propio proyecto: una descripción del hipertexto, indicaciones técnicas para crear un servidor y enlaces a otros servidores a medida que aparecían.',
      'Pocos usuarios tenían acceso a los ordenadores NeXT. Por eso una estudiante en prácticas en el CERN, Nicola Pellow, escribió un navegador más sencillo, llamado «de modo línea», capaz de funcionar en cualquier sistema. En 1991, Tim Berners-Lee difundió su software y en agosto lo anunció en grupos de noticias de Internet. El interés por el proyecto se extendió entonces por todo el mundo.',
      'Los primeros servidores estaban todos en laboratorios de física europeos. El primer servidor de Estados Unidos entró en funcionamiento en diciembre de 1991, también en un laboratorio de física de partículas, el SLAC, en California. El pequeño equipo del CERN no podía desarrollarlo todo solo. Tim Berners-Lee lanzó un llamamiento por Internet, y otros desarrolladores escribieron sus propios navegadores.',
      'A principios de 1993, un centro de la Universidad de Illinois, el NCSA, publica una primera versión del navegador Mosaic, pronto disponible para PC y Macintosh. Estos navegadores fáciles de usar aceleran de inmediato la difusión de la Web. El 30 de abril de 1993, el CERN pone a disposición el código fuente de WorldWideWeb sin regalías, lo que lo convierte en software libre. A finales de 1993 había más de 500 servidores conocidos, y la Web representaba el 1 % del tráfico de Internet.',
      'La primera conferencia internacional sobre la Web se celebró en el CERN en mayo de 1994, con 380 participantes. Al terminar ese año, la Web contaba con 10 000 servidores, 2 000 de ellos comerciales, y 10 millones de usuarios.',
      'Un punto era esencial: la Web debía seguir siendo un estándar abierto que nadie pudiera encerrar en un sistema propietario. En 1994, Tim Berners-Lee dejó el CERN para incorporarse al MIT, donde fundó el World Wide Web Consortium, el W3C. El CERN consideró que continuar el desarrollo superaba su misión principal. En abril de 1995, el instituto francés Inria se convirtió en la primera sede europea del consorcio.',
    ],
    [
      'La tectónica de placas, o por qué se mueven los continentes',
      'Según la teoría de la tectónica de placas, la capa externa de la Tierra está fragmentada en una docena de placas o más, grandes y pequeñas. Se desplazan unas respecto a otras, sobre un material más caliente y más móvil. Para el Servicio Geológico de Estados Unidos, que le dedicó en 1996 el libro This Dynamic Earth, esta teoría ha unificado el estudio de la Tierra, desde la paleontología hasta la sismología.',
      'La idea de que los continentes no siempre han ocupado su lugar actual es antigua. El cartógrafo Abraham Ortelius ya la sugirió en 1596. Se convierte en teoría científica en 1912, con dos artículos de un meteorólogo alemán de 32 años, Alfred Wegener. Sostiene que un supercontinente, Pangea, empezó a fragmentarse hace unos 200 millones de años.',
      'Wegener se apoya en el encaje de las costas de América del Sur y África, y en los fósiles idénticos de plantas y animales hallados a ambos lados del Atlántico. También invoca el clima: en la Antártida se han descubierto fósiles de plantas tropicales, en forma de yacimientos de carbón.',
      'Su teoría es mal recibida. No responde a la pregunta de sus críticos: ¿qué fuerzas podrían desplazar semejantes masas de roca a tales distancias? Wegener muere de frío en 1930, durante una expedición por el casquete de hielo de Groenlandia, sin haber convencido a la comunidad científica.',
      'El debate se reabre en la década de 1950 con la exploración de los océanos. Se descubre una inmensa cadena de montañas submarinas, la dorsal mediooceánica, de más de 50 000 km de longitud. Las rocas del fondo marino presentan además bandas de magnetización alterna, dispuestas a ambos lados de la dorsal. Registraron las inversiones del campo magnético terrestre.',
      'Una hipótesis relaciona estas observaciones: la expansión del fondo oceánico. El magma asciende a lo largo de las dorsales y forma corteza nueva, que se aleja poco a poco de ellas. Los testigos extraídos por el buque Glomar Challenger, que zarpó en 1968 para una campaña de un año, aportan la prueba decisiva de esta expansión. El geólogo Harry Hess había extraído la consecuencia: si se crea corteza en un lugar, debe desaparecer en otro. La corteza oceánica antigua se hunde en las fosas, esos cañones estrechos y muy profundos que bordean el Pacífico.',
      'El libro distingue varios tipos de límites entre placas. En los límites divergentes, las placas se separan y se forma corteza. En los convergentes, una placa se hunde bajo otra y se destruye corteza. En los transformantes, las placas se deslizan una junto a otra sin que se cree ni se destruya corteza. La falla de San Andrés, en California, de unos 1 300 km de longitud, es un ejemplo visible en tierra.',
      'Estos movimientos son lentos. La dorsal mesoatlántica se abre, en promedio, unos 2,5 centímetros al año. A lo largo de millones de años, eso basta para formar un océano: el Atlántico era al principio un estrecho brazo de mar. La dorsal del Pacífico Oriental, cerca de la isla de Pascua, supera los 15 centímetros al año. Estas velocidades también se miden desde el espacio, con técnicas como el GPS.',
      'Cuando dos continentes se encuentran, ninguno se hunde bajo el otro: la corteza se pliega y se eleva. La colisión de la India con Asia, hace 50 millones de años, dio origen así al Himalaya y a la meseta tibetana. La mayor parte de su crecimiento se produjo en los últimos diez millones de años. La meseta tibetana se encuentra a unos 4 600 m de altitud media.',
      'Los límites de placas son también las regiones donde se concentran los terremotos y los volcanes. El libro reconoce que algunos aspectos de la teoría siguen en debate. Una de las principales cuestiones abiertas es la misma que Wegener no había resuelto: la naturaleza de las fuerzas que mueven las placas.',
    ],
    [
      'Petra, la ciudad caravanera tallada en la arenisca',
      'Petra se encuentra en Jordania, entre el mar Rojo y el mar Muerto. Habitada desde la prehistoria, fue la capital de los nabateos. La ciudad está medio construida y medio excavada en la roca, entre montañas de arenisca roja surcadas de desfiladeros y gargantas.',
      'Petra era una ciudad de caravanas. En las épocas helenística y romana, se convirtió en un gran centro del comercio del incienso de Arabia, las sedas de China y las especias de la India. Formaba una encrucijada entre Arabia, Egipto y Siria-Fenicia.',
      'Se entra por el Siq, una hendidura natural y sinuosa en el acantilado que es la principal vía de acceso desde el este. Frente a él se alzan templos y tumbas esculpidos en la pared. La UNESCO ve en ellos las obras maestras de una ciudad perdida que fascina a los visitantes desde principios del siglo XIX.',
      'Entre ellos figuran las llamadas tumbas reales, el Khasneh, la Tumba de la Urna, la Tumba del Palacio y la Tumba Corintia, así como el Deir, el «monasterio». Sus fachadas mezclan la arquitectura helenística con la tradición nabatea de las tumbas excavadas en la roca. Para la UNESCO, esta mezcla da testimonio de un encuentro entre Oriente y Occidente en el cambio del primer milenio de nuestra era.',
      'Nada de esto habría existido sin agua. La región es en esencia árida. Los nabateos construyeron canales, túneles y presas de derivación, unidos a una vasta red de cisternas y depósitos que retenían las lluvias estacionales. Este sistema permitió una ocupación extensa de esta zona árida en las épocas nabatea, romana y bizantina.',
      'El lugar conserva la huella de otros periodos. Hay un asentamiento neolítico en Beidha, minas de cobre del cuarto milenio antes de nuestra era, una calle con columnas y un teatro de la ciudad grecorromana, una iglesia bizantina instalada en la Tumba de la Urna y antiguas fortalezas de los cruzados. La civilización nabatea, por su parte, floreció del siglo IV antes de nuestra era al siglo I de nuestra era.',
      'Petra figura en la Lista del Patrimonio Mundial desde 1985. El bien abarca 26 171 hectáreas, y sus límites coinciden con los del Parque Nacional de Petra.',
      'El lugar es vulnerable. Los monumentos sufren una erosión permanente causada por el viento y la lluvia. Están expuestos a las crecidas repentinas del Wadi Musa, que inundan el Siq cuando el sistema de derivación nabateo no se mantiene. A ello se suma la presión del turismo, que ha crecido mucho desde la inscripción y se concentra en pasos estrechos como el Siq.',
      'La protección de los sitios antiguos corresponde al Departamento de Antigüedades de Jordania. A largo plazo, la UNESCO considera necesaria una gestión que proteja el lugar de la presión de los visitantes y que haga del turismo un recurso para la región.',
    ],
  ],
  ar: [
    [
      'الأنهار الجليدية في العالم فقدت 450 مليار طن من الجليد في 2024',
      'للعام الثالث على التوالي، فقدت المناطق الجليدية الـ19 الخاضعة للرصد حول العالم جزءًا من جليدها، وفقًا للمنظمة العالمية للأرصاد الجوية.',
      'بلغت الخسارة في السنة الهيدرولوجية 2024 وحدها 450 مليار طن. وهي رابع أكبر خسارة سنوية منذ بدء الرصد. ولا تشمل الحصيلة الصفائح الجليدية في غرينلاند والقارة القطبية الجنوبية.',
      'منذ عام 1975، تجاوز إجمالي الخسائر 9 000 مليار طن. وتتعدى آثارها قمم الجبال، إذ تغذّي الثلوج والجليد أنهارًا تعتمد عليها مجتمعات تعيش في اتجاه المصب.',
      'لفهم هذا الاتجاه، جمع فريق دولي بين القياسات الميدانية وأرصاد الأقمار الصناعية من 2000 إلى 2023. وتغطّي الدراسة المنشورة في مجلة نيتشر فترة تختلف عن فترة الحصيلة السنوية للمنظمة العالمية للأرصاد الجوية.',
    ],
    [
      'دخول القانون الأوروبي للذكاء الاصطناعي حيّز التنفيذ',
      'دخل القانون الأوروبي للذكاء الاصطناعي حيّز التنفيذ في 1 أغسطس 2024. وتختلف الالتزامات باختلاف درجة المخاطر المرتبطة بكل استخدام.',
      'يختلف تصنيف أداة تصفية البريد المزعج عن تصنيف أداة فرز طلبات التوظيف. وتذكر المفوضية الأوروبية جودة البيانات والإشراف البشري ضمن متطلبات الأداة الثانية.',
      'تشمل الشفافية أيضًا المحادثات اليومية. والهدف أن يعرف الشخص متى كان يحاور آلة.',
    ],
    [
      'الطاقة الشمسية تقود نموًا قياسيًا في مصادر الطاقة المتجددة',
      'من أصل 585 غيغاواط أُضيفت إلى قدرات توليد الكهرباء المتجددة في العالم عام 2024، بلغت حصة الطاقة الشمسية وحدها 452 غيغاواط.',
      'وفقًا للوكالة الدولية للطاقة المتجددة، أضافت طاقة الرياح 113 غيغاواط أخرى. وارتفع إجمالي القدرة المتجددة في العالم بنسبة 15٫1٪ في سنة واحدة.',
      'تعبّر هذه الأرقام عن قدرة المنشآت. ولمعرفة كمية الكهرباء المنتجة فعليًا، ينبغي أيضًا معرفة مدة تشغيلها ومستوى القدرة أثناء التشغيل.',
    ],
    [
      'آلاف المجرات في أول صورة للحقل العميق من تلسكوب جيمس ويب',
      'احتاجت كاميرا الأشعة تحت الحمراء في تلسكوب جيمس ويب إلى تعريض استمر 12٫5 ساعة لالتقاط أول صورة للحقل العميق. وتضم هذه البقعة الصغيرة من السماء آلاف المجرات.',
      'بعض ألمع النقاط أقرب إلينا بكثير. فالنجوم المحاطة بأشعة طويلة تنتمي إلى مجرتنا. ويرجع شكل تلك الأشعة إلى تصميم مرآة التلسكوب.',
      'أما الأقواس المضيئة فلها أصل مختلف. تحني كتلة العنقود الأمامي مسار الضوء القادم من مجرات أبعد. وتُكبّر ظاهرة عدسة الجاذبية هذه صور المجرات وتغيّر شكلها.',
    ],
    [
      'معاهدة أعالي البحار تدخل حيّز التنفيذ',
      'اعتُمدت معاهدة التنوع البيولوجي البحري في المناطق الواقعة خارج نطاق الولاية الوطنية في 19 يونيو 2023، ودخلت حيّز التنفيذ في 17 يناير 2026.',
      'ينص الاتفاق على إطار مشترك لإنشاء مناطق بحرية محمية في هذه المياه. وينظّم كذلك تقييم الآثار المحتملة لبعض الأنشطة في البيئة البحرية.',
      'يتناول النص أيضًا الموارد الجينية البحرية وتقاسم المنافع الناتجة عن استخدامها والإمكانات العلمية المتاحة للدول.',
    ],
    [
      'خمسة مواقع أفريقية انضمّت إلى قائمة التراث العالمي عام 2024',
      'أضافت لجنة التراث العالمي 26 موقعًا إلى قائمتها عام 2024. ويشمل هذا العدد توسعتين كبيرتين لموقعين مسجّلين من قبل.',
      'تقع خمسة من المواقع في أفريقيا. وفي جنوب أفريقيا، يرتبط تسجيل موقعين بأماكن تستعيد ذكرى نيلسون مانديلا وآثار الوجود البشري في العصر الجليدي البليستوسيني.',
      'ويكتمل الاختيار الأفريقي بالبلاط الملكي في تيبيلي في بوركينا فاسو، والمرتفعات في إثيوبيا، ومدينة جيدي التاريخية في كينيا.',
    ],
    [
      'القارة القطبية الجنوبية، أرض مخصّصة للسلام والعلم',
      'وُقّعت معاهدة أنتاركتيكا في واشنطن في 1 ديسمبر 1959، ووقّعها اثنا عشر بلدًا. وكان علماء هذه البلدان قد عملوا في القارة القطبية الجنوبية وحولها خلال السنة الجيوفيزيائية الدولية 1957-1958. ودخلت المعاهدة حيّز التنفيذ عام 1961.',
      'يتلخّص المبدأ الأول في جملة واحدة: لا يُسمح في القارة القطبية الجنوبية إلا بالأنشطة السلمية. وتذكره أمانة المعاهدة في مقدمة الأحكام المهمة، مع الإشارة إلى المادة الأولى.',
      'ويأتي العلم بعد ذلك مباشرة. تُبقي المادة الثانية على حرية البحث العلمي وعلى التعاون من أجله. وتضيف المادة الثالثة أن الملاحظات والنتائج العلمية المتحصّلة في القارة القطبية الجنوبية تُتبادل وتُتاح بحرية.',
      'بقيت مسألة الأراضي. كانت لسبعة من الموقّعين مطالبات إقليمية يتداخل بعضها أحيانًا: الأرجنتين وأستراليا وتشيلي وفرنسا والنرويج ونيوزيلندا والمملكة المتحدة. وهناك بلدان أخرى لا تعترف بأي مطالبة. أما الولايات المتحدة وروسيا فتحتفظان بما يسمّى «أساسًا للمطالبة».',
      'لا تحسم المادة الرابعة هذا الخلاف، بل تجمّده. فلا شيء مما يجري في أثناء سريان المعاهدة يصلح سندًا لتأييد مطالبة بالسيادة أو للاعتراض عليها. ولا يجوز تقديم مطالبة جديدة ولا توسيع مطالبة قائمة.',
      'يستند احترام هذه القواعد إلى حق واسع جدًا في التفتيش. فبحسب المادة السابعة، تكون جميع مناطق القارة القطبية الجنوبية ومحطاتها ومنشآتها والمعدات الموجودة فيها متاحة للتفتيش في أي وقت. وقد انضمّت بلدان أخرى إلى المعاهدة منذ عام 1961. وفي نهاية عام 2026، كانت الأمانة تحصي 58 طرفًا في المجموع.',
      'يكمّل المعاهدةَ نصٌّ آخر. فقد وُقّع بروتوكول حماية البيئة في مدريد في 4 أكتوبر 1991 ودخل حيّز التنفيذ عام 1998. ويعيّن القارة القطبية الجنوبية محميةً طبيعية مكرّسة للسلام والعلم.',
      'تحظر المادة 7 منه جميع الأنشطة المتصلة بالموارد المعدنية، باستثناء البحث العلمي. ولا يمكن إلغاء هذا الحظر أو تعديله إلا إذا كان نظام قانوني ملزم خاص بهذه الأنشطة ساريًا. وإنشاء نظام كهذا يتطلب توافقًا في الآراء.',
      'يُقال أحيانًا إن البروتوكول ينتهي العمل به عام 2048. وتعدّ الأمانة ذلك تفسيرًا خاطئًا: فلا البروتوكول ولا المعاهدة لهما تاريخ انتهاء. وطوال خمسين عامًا ابتداءً من 1998، لا يمكن تعديل البروتوكول إلا بموافقة الأطراف الاستشارية بالإجماع. واعتبارًا من 2048، يحق لأي طرف منها أن يدعو إلى مؤتمر لاستعراض سير العمل به.',
      'للبروتوكول ستة مرفقات. وقد أنشأ أيضًا لجنة حماية البيئة، وهي هيئة استشارية تجتمع كل عام. وتقدّم اللجنة المشورة وتصوغ توصيات بشأن تطبيق النص.',
    ],
    [
      'التضخم، أو كيف يُقاس ارتفاع الأسعار',
      'يُقال إن هناك تضخمًا عندما ترتفع الأسعار عمومًا، لا أسعار بعض السلع والخدمات فقط. عندئذ يشتري كل يورو أقل مما كان يشتريه من قبل. ويرى البنك المركزي الأوروبي أن التضخم يُضعف بذلك قيمة النقود شيئًا فشيئًا.',
      'لقياسه، تُجمع في «سلة» واحدة السلع والخدمات التي تستهلكها الأسر خلال سنة. تضم السلة مشتريات يومية مثل الغذاء والصحف والبنزين، وسلعًا معمّرة مثل الملابس والحواسيب والغسالات، وخدمات مثل الحلاقة والتأمين والإيجار.',
      'لا تتساوى المنتجات في وزنها داخل الحساب. فأثر تغيّر السعر يتوقف على متوسط ما تنفقه الأسر على المنتج. وفي المثال الذي يقدّمه البنك المركزي الأوروبي، تمثّل القهوة والشاي والكاكاو معًا 0٫4٪ من السلة. أما البنزين وسائر المحروقات وزيوت التشحيم فتمثّل 4٫6٪.',
      'في منطقة اليورو، يسمّى المؤشر «المؤشر المنسّق لأسعار المستهلكين». وتعني كلمة «المنسّق» أن جميع بلدان الاتحاد الأوروبي تتبع المنهجية نفسها. وقبل اليورو، كان كل بلد يقيس التضخم بإجراءاته الخاصة.',
      'تُجمع ملايين الأسعار كل شهر. ويغطي المؤشر في المتوسط نحو 700 سلعة وخدمة. يحسب كل معهد وطني للإحصاء مؤشر بلده ويرسل أرقامه إلى يوروستات، الذي يحسب بعد ذلك مؤشر منطقة اليورو كلها.',
      'يقارن معدل التضخم السنوي السعر الإجمالي للسلة في شهر معيّن بسعرها في الشهر نفسه من السنة السابقة. ويضرب البنك المركزي الأوروبي مثلًا بسلة صغيرة تضم أرغفة خبز وفناجين قهوة وقصّات شعر وسترة شتوية. تكلّف السلة 850 يورو في سنة الأساس و875 يورو بعد سنة. فيرتفع المؤشر من 100 إلى 102٫9، أي أن التضخم يبلغ 2٫9٪.',
      'مهمة البنك المركزي الأوروبي هي الحفاظ على استقرار الأسعار. ويسعى إلى تضخم منخفض ومستقر ويمكن توقّعه، بمعدل 2٪ على المدى المتوسط. وحتى بهذه الوتيرة يتراكم الأثر: فبعد عشر سنوات تكون الأسعار قد ارتفعت بأكثر من 20٪ بكثير.',
      'تُظهر الاستطلاعات أن المستهلكين يشعرون غالبًا بأن التضخم أعلى مما تبيّنه المؤشرات. ويذكر البنك المركزي الأوروبي تفسيرات عدة مستمدة من دراسات أكاديمية. فنحن ننتبه إلى ارتفاع الأسعار أكثر من انتباهنا إلى استقرارها أو انخفاضها. ونهتم بالمشتريات المنتظمة أكثر من المشتريات العرضية والاقتطاعات التلقائية من الحساب.',
      'يستند المؤشر إلى سلة تمثّل مجموع الأسر، في حين أن لكل أسرة نفقاتها الخاصة. والأسر التي ترتفع أسعار مشترياتها أكثر من المتوسط تكون على الأرجح أكثر إدراكًا لذلك. ولا يشمل المؤشر بعد التكاليف المرتبطة بتملّك المسكن. وعقب مراجعة الاستراتيجية عام 2021، أيّد مجلس محافظي البنك المركزي الأوروبي إدراجها، وهو مشروع طويل الأمد يعمل عليه يوروستات.',
    ],
    [
      'كيف يدرّب اللقاح جهاز المناعة',
      'العامل الممرض بكتيريا أو فيروس أو طفيلي أو فطر قادر على إحداث مرض. يواجهه الجسم أولًا بحواجز مادية: الجلد والمخاط والأهداب، وهي شعيرات مجهرية تُبعد الشوائب عن الرئتين. وإذا تمكّن عامل ممرض من إصابة الجسم مع ذلك، بدأ جهاز المناعة عمله.',
      'يحمل كل عامل ممرض عناصر خاصة به. وتسمّي منظمة الصحة العالمية الجزء الذي يحفّز تكوين الأجسام المضادة «المستضد». وتشبّه الأجسام المضادة بجنود، كلٌّ منهم مدرَّب على التعرّف إلى مستضد بعينه. وفي الجسم آلاف الأنواع المختلفة منها.',
      'عندما يلتقي الجسم مستضدًا للمرة الأولى، يحتاج جهاز المناعة إلى وقت كي يستجيب وينتج الأجسام المضادة المناسبة. وفي هذه الأثناء قد يمرض الشخص. والأجسام المضادة الموجّهة إلى عامل ممرض لا تحمي عادةً من عامل آخر، إلا إذا كان العاملان شديدَي التشابه.',
      'بعد ذلك يحتفظ الجسم بذاكرة هذا اللقاء. فمع الأجسام المضادة، ينتج خلايا ذاكرة تبقى حيّة بعد القضاء على العامل الممرض. وإذا عاد العامل نفسه، جاءت الاستجابة أسرع وأنجع بكثير من المرة الأولى.',
      'يُحدث اللقاح هذا التعلّم من دون المرض. فهو يحتوي على عناصر مُضعَفة أو غير نشطة من كائن معيّن، تثير استجابة مناعية. أما أحدث اللقاحات فتحتوي على المخطط الذي يتيح للجسم أن ينتج المستضد بنفسه. وفي الحالتين، لا تسبّب النسخة التي يتلقاها الشخص المرض، لكنها تهيّئ الجسم ليستجيب كما كان سيفعل أمام العامل الممرض الحقيقي.',
      'تتطلب بعض اللقاحات جرعات عدة تفصل بينها أسابيع أو أشهر. ويكون ذلك ضروريًا أحيانًا لإنتاج أجسام مضادة طويلة العمر وتكوين خلايا ذاكرة.',
      'لا يمكن تلقيح الجميع. فبعض الأشخاص قد لا يستطيعون تلقّي بعض اللقاحات، حين يُضعف جهازَهم المناعي اعتلالٌ مثل السرطان أو فيروس نقص المناعة البشرية، أو حين يعانون حساسية شديدة تجاه بعض المكوّنات. ومع ذلك قد يحميهم العيش بين أشخاص ملقَّحين. فكلما زاد عدد الملقَّحين، قلّ احتمال تعرّض مَن لا تستطيع اللقاحات حمايتهم لعوامل ممرضة خطيرة. وتسمّي منظمة الصحة العالمية ذلك المناعة الجماعية.',
      'وتبيّن منظمة الصحة العالمية حدود هذه الحماية أيضًا. فلا يوجد لقاح يمنح وحده حماية كاملة. والمناعة الجماعية لا تحمي حماية كاملة مَن لا يمكن تلقيحهم، وإن كانت توفّر لهم حماية كبيرة.',
      'يبيّن تاريخ شلل الأطفال ما يستطيع التلقيح تغييره. ففي أوائل القرن العشرين، كان المرض منتشرًا في العالم كله ويصيب بالشلل مئات الآلاف من الأشخاص كل عام. ثم طُوّر لقاحان فعّالان. وفي ثمانينيات القرن العشرين، وحّدت البلدان جهودها للقضاء عليه، وجرى الإشهاد على خلوّ القارة الأفريقية من شلل الأطفال في أغسطس 2020.',
    ],
    [
      'كيف وُلدت شبكة الويب في مختبر للفيزياء',
      'اخترع تيم بيرنرز لي الشبكة العنكبوتية العالمية عام 1989، وهو عالم بريطاني كان يعمل في سيرن. وجاءت استجابةً لحاجة محددة: أن يتمكن الباحثون في الجامعات والمعاهد حول العالم من تبادل معلوماتهم تلقائيًا.',
      'يجمع سيرن أكثر من 17 000 عالم من أكثر من 100 بلد، بحسب المختبر. ويعمل معظمهم في بلدانهم ولا يقضون في الموقع إلا جزءًا من وقتهم. وكانت الفكرة الأساسية هي الجمع بين الحواسيب وشبكات البيانات والنص التشعبي في نظام معلومات عالمي قوي وسهل الاستخدام.',
      'كتب تيم بيرنرز لي مقترحًا أول في مارس 1989. وبالتعاون مع المهندس البلجيكي روبرت كايو، حوّله إلى مقترح رسمي في نوفمبر 1990. وتصف الوثيقة مشروعًا للنص التشعبي باسم «WorldWideWeb»، يمكن فيه تصفّح «شبكة» من الوثائق بواسطة «متصفحات».',
      'في نهاية عام 1990، كان أول خادم وأول متصفح يعملان في سيرن على حاسوب من نوع NeXT. وكانت عليه ملصقة مكتوبة بخط اليد تطلب عدم إطفاء الجهاز. أما الموقع الأول، info.cern.ch، فكان يعرّف بالمشروع نفسه: وصف للنص التشعبي، وإرشادات تقنية لإنشاء خادم، وروابط إلى الخوادم الأخرى كلما ظهرت.',
      'لم يكن حاسوب NeXT متاحًا إلا لعدد قليل من المستخدمين. لذلك كتبت نيكولا بيلو، وهي طالبة متدربة في سيرن، متصفحًا أبسط يعمل «بنمط السطر» ويمكن تشغيله على أي نظام. وفي عام 1991 نشر تيم بيرنرز لي برنامجه، ثم أعلن عنه في أغسطس في مجموعات النقاش على الإنترنت. فامتد الاهتمام بالمشروع إلى العالم كله.',
      'كانت الخوادم الأولى كلها في مختبرات فيزياء أوروبية. وبدأ أول خادم في الولايات المتحدة العمل في ديسمبر 1991، في مختبر لفيزياء الجسيمات هو الآخر، وهو مختبر SLAC في كاليفورنيا. ولم يكن فريق سيرن الصغير قادرًا على تطوير كل شيء وحده. فوجّه تيم بيرنرز لي نداءً عبر الإنترنت، وكتب مطوّرون آخرون متصفحاتهم الخاصة.',
      'في مطلع عام 1993، أصدر مركز NCSA في جامعة إلينوي نسخة أولى من متصفح «موزايك»، الذي صار متاحًا بعد وقت قصير على الحواسيب الشخصية وحواسيب ماكنتوش. وسرعان ما عجّلت هذه المتصفحات السهلة الاستخدام انتشار الويب. وفي 30 أبريل 1993، أتاح سيرن الشيفرة المصدرية لبرنامج WorldWideWeb من دون رسوم، فأصبح برنامجًا حرًّا. وفي أواخر 1993 كان هناك أكثر من 500 خادم معروف، وكانت الويب تمثّل 1٪ من حركة البيانات على الإنترنت.',
      'عُقد المؤتمر الدولي الأول عن الويب في سيرن في مايو 1994، بحضور 380 مشاركًا. وفي نهاية تلك السنة، كانت الويب تضم 10 000 خادم، منها 2 000 خادم تجاري، و10 ملايين مستخدم.',
      'كان هناك أمر أساسي: أن تبقى الويب معيارًا مفتوحًا لا يستطيع أحد حبسه في نظام احتكاري. وفي عام 1994 غادر تيم بيرنرز لي سيرن إلى معهد ماساتشوستس للتكنولوجيا، حيث أسّس اتحاد شبكة الويب العالمية W3C. ورأى سيرن أن مواصلة التطوير تتجاوز مهمته الأساسية. وفي أبريل 1995 أصبح المعهد الفرنسي «إنريا» أول مقرّ أوروبي للاتحاد.',
    ],
    [
      'تكتونية الصفائح، أو لماذا تتحرك القارات',
      'بحسب نظرية تكتونية الصفائح، تنقسم الطبقة الخارجية للأرض إلى نحو اثنتي عشرة صفيحة أو أكثر، بين كبيرة وصغيرة. وتتحرك هذه الصفائح بعضها بالنسبة إلى بعض، محمولةً على مادة أشد حرارة وأكثر حركة. وترى هيئة المسح الجيولوجي في الولايات المتحدة، التي خصّصت لها عام 1996 كتاب This Dynamic Earth، أن هذه النظرية وحّدت دراسة الأرض، من علم الأحافير إلى علم الزلازل.',
      'فكرة أن القارات لم تكن دائمًا في مواضعها الحالية قديمة. فقد طرحها رسّام الخرائط أبراهام أورتيليوس منذ عام 1596. ثم صارت نظرية علمية عام 1912، بمقالين كتبهما عالم أرصاد ألماني عمره 32 عامًا، هو ألفريد فيغنر. ورأى أن قارة عملاقة، هي بانجيا، بدأت تتفكك قبل نحو 200 مليون سنة.',
      'استند فيغنر إلى تطابق سواحل أمريكا الجنوبية وأفريقيا، وإلى أحافير متماثلة لنباتات وحيوانات وُجدت على جانبي المحيط الأطلسي. واستشهد بالمناخ أيضًا: فقد اكتُشفت في القارة القطبية الجنوبية أحافير نباتات مدارية، على هيئة رواسب فحم.',
      'لم تلقَ نظريته قبولًا. فهي لم تُجب عن سؤال منتقديه: أي قوى تستطيع تحريك كتل صخرية بهذا الحجم كل هذه المسافات؟ ومات فيغنر متجمّدًا عام 1930، خلال رحلة استكشافية على الغطاء الجليدي في غرينلاند، من دون أن يقنع الأوساط العلمية.',
      'تجدّد النقاش في خمسينيات القرن العشرين مع استكشاف المحيطات. فقد اكتُشفت سلسلة هائلة من الجبال تحت البحر، هي حيد منتصف المحيط، يزيد طولها على 50 000 كيلومتر. وتُظهر صخور قاع البحر كذلك أشرطة متعاقبة المغنطة على جانبي الحيد. وقد سجّلت هذه الأشرطة انقلابات المجال المغناطيسي للأرض.',
      'تربط فرضية واحدة بين هذه الملاحظات: اتساع قاع المحيط. تصعد الصهارة على امتداد الحيود وتكوّن قشرة جديدة تبتعد عنها شيئًا فشيئًا. وقدّمت العيّنات اللبّية التي استخرجتها السفينة «غلومار تشالنجر»، بعد إبحارها عام 1968 في رحلة دامت سنة، الدليل الحاسم على هذا الاتساع. وكان الجيولوجي هاري هيس قد استخلص النتيجة: إذا نشأت قشرة في مكان، فلا بد أن تزول في مكان آخر. فالقشرة المحيطية القديمة تغوص في الخنادق، وهي أخاديد ضيقة وعميقة جدًا تحفّ بالمحيط الهادئ.',
      'يميّز الكتاب عدة أنواع من الحدود بين الصفائح. عند الحدود المتباعدة تبتعد الصفائح وتتكوّن قشرة. وعند الحدود المتقاربة تغوص صفيحة تحت أخرى وتُدمَّر قشرة. وعند الحدود التحويلية تنزلق الصفائح إحداها بمحاذاة الأخرى من دون تكوّن قشرة أو تدميرها. وصدع سان أندرياس في كاليفورنيا، الذي يبلغ طوله نحو 1 300 كيلومتر، مثال ظاهر على اليابسة.',
      'هذه الحركات بطيئة. فحيد منتصف الأطلسي يتّسع بمعدل نحو 2٫5 سنتيمتر في السنة. وعلى مدى ملايين السنين، يكفي ذلك لتكوين محيط: فالأطلسي لم يكن في البداية سوى لسان بحري ضيق. أما مرتفع شرق المحيط الهادئ، قرب جزيرة القيامة، فيتجاوز 15 سنتيمترًا في السنة. وتُقاس هذه السرعات من الفضاء أيضًا، بتقنيات مثل نظام تحديد المواقع العالمي.',
      'عندما تلتقي قارتان، لا تغوص إحداهما تحت الأخرى، بل تنثني القشرة وترتفع. وهكذا نشأت جبال الهيمالايا وهضبة التبت من اصطدام الهند بآسيا قبل 50 مليون سنة. وحدث معظم نموّهما خلال آخر عشرة ملايين سنة. وتقع هضبة التبت على ارتفاع نحو 4 600 متر في المتوسط.',
      'حدود الصفائح هي أيضًا المناطق التي تتركز فيها الزلازل والبراكين. ويقرّ الكتاب بأن جوانب من النظرية ما زالت موضع نقاش. ومن أبرز الأسئلة المفتوحة السؤال نفسه الذي لم يحسمه فيغنر: طبيعة القوى التي تحرّك الصفائح.',
    ],
    [
      'البتراء، مدينة القوافل المنحوتة في الحجر الرملي',
      'تقع البتراء في الأردن، بين البحر الأحمر والبحر الميت. سكنها الإنسان منذ عصور ما قبل التاريخ، وكانت عاصمة الأنباط. والمدينة نصفها مبنيّ ونصفها منحوت في الصخر، وسط جبال من الحجر الرملي الأحمر تشقّها الممرات والأودية الضيقة.',
      'كانت البتراء مدينة قوافل. وفي العصرين الهلنستي والروماني، صارت مركزًا كبيرًا لتجارة بخور الجزيرة العربية وحرير الصين وتوابل الهند. وكانت ملتقى طرق بين الجزيرة العربية ومصر وسوريا-فينيقيا.',
      'يدخل الزائر إليها من السيق، وهو شقّ طبيعي متعرّج في الجرف هو المدخل الرئيسي من جهة الشرق. وتنتصب قبالته معابد ومدافن منحوتة في الواجهة الصخرية. وترى اليونسكو فيها روائع مدينة مفقودة تأسر الزوار منذ مطلع القرن التاسع عشر.',
      'ومن بينها ما يُعرف بالمدافن الملكية، وهي الخزنة وضريح الجرّة وضريح القصر والضريح الكورنثي، إضافة إلى الدير. وتمزج واجهاتها بين العمارة الهلنستية وتقليد الأنباط في نحت المدافن في الصخر. وترى اليونسكو في هذا الامتزاج لقاءً بين الشرق والغرب عند مطلع الألفية الأولى للميلاد.',
      'ما كان لشيء من ذلك أن يوجد لولا الماء. فالمنطقة قاحلة في معظمها. وقد بنى الأنباط قنوات وأنفاقًا وسدودًا لتحويل المياه، موصولةً بشبكة واسعة من الصهاريج والخزانات التي كانت تحفظ مياه الأمطار الموسمية. وأتاح هذا النظام استيطانًا واسعًا لهذه المنطقة القاحلة في العصور النبطية والرومانية والبيزنطية.',
      'يحتفظ الموقع بآثار عصور أخرى. ففيه مستوطنة من العصر الحجري الحديث في البيضا، ومناجم نحاس من الألفية الرابعة قبل الميلاد، وشارع معمّد ومسرح من المدينة اليونانية الرومانية، وكنيسة بيزنطية أقيمت في ضريح الجرّة، وقلاع صليبية قديمة. أما الحضارة النبطية فازدهرت من القرن الرابع قبل الميلاد إلى القرن الأول للميلاد.',
      'البتراء مدرجة في قائمة التراث العالمي منذ عام 1985. وتبلغ مساحة الموقع 26 171 هكتارًا، وتتطابق حدوده مع حدود متنزه البتراء الوطني.',
      'الموقع هشّ. وتتعرض المعالم لتعرية دائمة بفعل الرياح والأمطار. وهي معرّضة للسيول المفاجئة في وادي موسى، التي تغمر السيق إذا لم يُصَن نظام تحويل المياه النبطي. ويضاف إلى ذلك ضغط السياحة، التي نمت كثيرًا منذ إدراج الموقع وتتركز في ممرات ضيقة مثل السيق.',
      'تتولى دائرة الآثار العامة في الأردن حماية المواقع الأثرية. وترى اليونسكو أن الموقع يحتاج على المدى الطويل إلى إدارة تحميه من ضغط الزوار وتجعل السياحة موردًا للمنطقة.',
    ],
  ],
}
const originalNotes = archive('2026-01-21').articles
export function withoutVersions(article: Article): Article {
  const { versions: _versions, ...base } = article
  return base
}

// Drafts stay in this tab, scoped to one edition. A new article has no id
// yet. An existing article can have separate edits in each reading version.
export function sameDraft(a: Article, b: Article) {
  return a.id === b.id && (a.id === undefined || a.language === b.language)
}

export function resumeDraft(
  fresh: Article,
  drafts: readonly Article[],
  e: Edition,
) {
  const saved = drafts.find(draft => sameDraft(draft, fresh))
  if (!saved) return fresh
  return {
    ...saved,
    section: e.sections.includes(saved.section) ? saved.section : fresh.section,
    // Both can be changed outside the editor while the draft is open.
    saved: fresh.saved,
    hidden: fresh.hidden,
  }
}
export function articleLanguages(article: Article, fallback?: string) {
  if (article.kind === 'Archive')
    return bundled.filter(
      code => code === 'fr' || readingArticle(article, code).language === code,
    )
  const primary = article.language ?? fallback
  return [
    ...(primary ? [primary] : []),
    ...(article.versions ?? []).map(item => item.language),
  ]
}

// Only offer languages in which every visible article can actually be read.
export function editionLanguages(e: Edition, sample = false) {
  const stories = e.articles.filter(
    a => !a.hidden && (a.kind === 'Archive') === sample,
  )
  const [first, ...others] = stories.map(a => articleLanguages(a, e.language))
  return first?.filter(code => others.every(list => list.includes(code))) ?? []
}
export function readingArticle(article: Article, language: string): Article {
  const version = article.versions?.find(item => item.language === language)
  if (version) {
    return {
      ...withoutVersions(article),
      language,
      title: version.title,
      kind: version.edited ? 'Modification personnelle' : 'Traduction IA',
      paragraphs: article.paragraphs.map((p, i) => ({
        ...p,
        text: version.texts[i]!,
      })),
    }
  }
  if (article.kind !== 'Archive' || !Object.hasOwn(notes, language))
    return article
  const index = originalNotes.findIndex(a => a.title === article.title)
  const original = originalNotes[index]
  const translation = notes[language]?.[index]
  // An import or an edit may have retained a headline but changed the copy.
  if (
    !original ||
    !translation ||
    // A version that lacks a paragraph is not offered at all.
    translation.length !== original.paragraphs.length + 1 ||
    article.paragraphs.length !== original.paragraphs.length ||
    article.paragraphs.some(
      (p, i) => p.text !== original.paragraphs[i]?.text || p.quote !== p.text,
    )
  )
    return article
  return {
    ...article,
    language,
    title: translation[0],
    paragraphs: article.paragraphs.map((p, i) => ({
      ...p,
      text: translation[i + 1] ?? p.text,
    })),
  }
}

// Keep a translation reversible until the reader changes its text.
// The stored original also keeps the exact quotes and its original language.
export function editedArticle(
  original: Article | undefined,
  draft: Article,
): Article {
  if (original) {
    const shown = readingArticle(original, draft.language ?? 'fr')
    if (
      draft.title === shown.title &&
      Equal.equals(draft.paragraphs, shown.paragraphs)
    )
      return {
        ...original,
        section: draft.section,
        photo: draft.photo,
        width: draft.width,
      }
    if (original.versions?.some(v => v.language === draft.language)) {
      return {
        ...original,
        section: draft.section,
        photo: draft.photo,
        width: draft.width,
        versions: original.versions.map(v =>
          v.language !== draft.language
            ? v
            : {
                ...v,
                title: draft.title,
                texts: draft.paragraphs.map(p => p.text),
                edited: true,
              },
        ),
      }
    }
  }
  return { ...withoutVersions(draft), kind: 'Modification personnelle' }
}
