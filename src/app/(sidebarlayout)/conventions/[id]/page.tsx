'use client'
import ConventionPage from "@/app/component/ConventionPage";
import { withPageAuthRequired } from "@auth0/nextjs-auth0/client";
import { rememberConvention } from "@/libs/recentConventions";
import { useEffect } from "react";

export default withPageAuthRequired(function GamePage({ params }: {params: {id: string}}) {
  useEffect(() => {
    rememberConvention(params.id);
  }, [params.id]);

  return (
    <>
      <ConventionPage id={params.id}/>
    </>
  )
});
