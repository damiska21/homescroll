import React from "react";
import { FaRss, FaYoutube } from "react-icons/fa";

type PostProps = {
  type: string;
  title: string;
  desc: string;
};

export default function Post({ type, title, desc }: PostProps) {
  let icon;
  switch (type) {
    case "yt":
      icon = <FaYoutube />;
      break;
    case "rss":
      icon = <FaRss />;
      break;
    default:
      break;
  }
  return (
    <article>
      {icon}
      <h1>{title}</h1>
      <p>{desc}</p>
    </article>
  );
}
