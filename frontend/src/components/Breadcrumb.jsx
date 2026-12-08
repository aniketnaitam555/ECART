import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";


import React from "react";
import { ChevronRight, MoreHorizontal } from "lucide-react";

const Breadcrumb = ({ children, ...props }) => {
  return (
    <nav aria-label="breadcrumb" {...props}>
      {children}
    </nav>
  );
};

const BreadcrumbList = ({ children, className = "", ...props }) => {
  return (
    <ol
      className={`flex flex-wrap items-center gap-2 text-sm text-gray-500 ${className}`}
      {...props}
    >
      {children}
    </ol>
  );
};

const BreadcrumbItem = ({ children, className = "", ...props }) => {
  return (
    <li
      className={`inline-flex items-center gap-2 ${className}`}
      {...props}
    >
      {children}
    </li>
  );
};

const BreadcrumbLink = ({ children, asChild, className = "", ...props }) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      className: `${children.props.className || ""} ${className} hover:text-green-600 transition-colors`,
    });
  }

  return (
    <a
      className={`hover:text-green-600 transition-colors ${className}`}
      {...props}
    >
      {children}
    </a>
  );
};

const BreadcrumbSeparator = ({ children, className = "", ...props }) => {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={`flex items-center text-gray-400 ${className}`}
      {...props}
    >
      {children || <ChevronRight size={14} />}
    </li>
  );
};

const BreadcrumbPage = ({ children, className = "", ...props }) => {
  return (
    <span
      role="link"
      aria-current="page"
      className={`font-medium text-gray-900 ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

const BreadcrumbEllipsis = ({ className = "", ...props }) => {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      className={`flex items-center justify-center ${className}`}
      {...props}
    >
      <MoreHorizontal size={16} />
      <span className="sr-only">More</span>
    </span>
  );
};

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbSeparator,
  BreadcrumbPage,
  BreadcrumbEllipsis,
};
