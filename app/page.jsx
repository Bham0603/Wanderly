import { redirect } from "next/navigation";
import Wanderly from "../Wanderly";
import { destinationPath, storyFromSlug, storyNames } from "../stories";

export default async function HomePage({ searchParams }) {
  const { story, ...query } = await searchParams;
  const destination = storyFromSlug(
    typeof story === "string" ? story.toLowerCase() : "",
  );
  if (destination) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (typeof item === "string") params.append(key, item);
      }
    }
    const search = params.size ? "?" + params : "";
    redirect(destinationPath(destination) + search);
  }

  return (
    <Wanderly
      initialStory={storyNames[0]}
      initialPlace={typeof query.place === "string" ? query.place : ""}
    />
  );
}
