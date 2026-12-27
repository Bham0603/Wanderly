import { notFound } from "next/navigation";
import Wanderly from "../../../Wanderly";
import { storyFromSlug } from "../../../stories";

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const story = storyFromSlug(slug);
  if (!story) notFound();
  return { title: story + " | Wanderly" };
}

export default async function DestinationPage({ params, searchParams }) {
  const [{ slug }, { place }] = await Promise.all([params, searchParams]);
  const story = storyFromSlug(slug);
  if (!story) notFound();

  return (
    <Wanderly
      initialStory={story}
      initialPlace={typeof place === "string" ? place : ""}
    />
  );
}
