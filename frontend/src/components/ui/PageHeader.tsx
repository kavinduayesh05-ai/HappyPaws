"use client";

import HeroHeader from "./HeroHeader";

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: { href: string; label: string }[];
  actions?: React.ReactNode;
}

export default function PageHeader({ title, description, breadcrumbs, actions }: PageHeaderProps) {
  return <HeroHeader compact title={title} description={description} breadcrumbs={breadcrumbs} actions={actions} />;
}
