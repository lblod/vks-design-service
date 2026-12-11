/**
 * All triples of the road sign concept with code `B9`
 * (http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535),
 * as returned by a query for all properties of that sign concept. The
 * properties are the ones `getTrafficSignalConcepts` reads (its own concept
 * properties plus `dct:type`, `mobiliteit:grafischeWeergave`,
 * `mobiliteit:heeftInstructie` and `mobiliteit:heeftMogelijkOnderbord`).
 *
 * The raw SPARQL result is kept in `sign-response.json` in the project root.
 */
export const mockMowSign = `
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://data.lblod.info/vocabularies/mobiliteit/heeftGerelateerdVerkeersbordconcept>	<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/e84d5732cf1299f012da33d3f8d76b0dfb7213ae86f0ed0fe76044f7f900424f> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://data.lblod.info/vocabularies/mobiliteit/heeftGerelateerdVerkeersbordconcept>	<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/1b0064d6a66dc26109c3173acb5254c81e508aa875ff16764b6d45cb34ef651a> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://purl.org/dc/terms/type>	<http://data.vlaanderen.be/id/concept/Verkeersbordcategorie/737da5751bc7f311398a834f34df310dd95255a0b62afa2db2882c72d54b47d2> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<https://data.vlaanderen.be/ns/mobiliteit#grafischeWeergave>	<http://mobiliteit.vo.data.gift/images/68A6C563784670D141F22F66> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<https://data.vlaanderen.be/ns/mobiliteit#heeftMogelijkOnderbord>	<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/57fdbb852e7bdcb6450e61b8d6b837930a26881c6709e2e456c3544d5cb465c9> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://www.w3.org/1999/02/22-rdf-syntax-ns#type>	<https://data.vlaanderen.be/ns/mobiliteit#Verkeerstekenconcept> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://www.w3.org/1999/02/22-rdf-syntax-ns#type>	<https://data.vlaanderen.be/ns/mobiliteit#Verkeersbordconcept> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<https://data.vlaanderen.be/ns/mobiliteit#heeftInstructie>	<http://data.lblod.info/templates/07e24df9-2f4c-4ebf-97b1-8a157b81cb0d> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://data.lblod.info/vocabularies/mobiliteit/heeftGerelateerdVerkeersbordconcept>	<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/e076d4553d8995d0739ad74dc30dbb5cf4095b6c0a9e9a68503e7a7da03f3b9e> .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://mu.semte.ch/vocabularies/core/uuid>	"439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535" .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://www.w3.org/2004/02/skos/core#prefLabel>	"B9" .
<http://data.vlaanderen.be/id/concept/Verkeersbordconcept/439b3909b6eae9c6a87120b407e1bdcc0245cda415266347b1f4b930f3573535>	<http://www.w3.org/2004/02/skos/core#scopeNote>	"Voorrangsweg." .
`;
