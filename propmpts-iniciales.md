# Firts prompt to create the prompt to create the data model

- Instructions
You are an expert in prompt engineering.

Given the following prompt, prepare it using best-practice structure (role, objective, etc.) and formatting to achieve a precise and comprehensive result. Stick strictly to the requested objective by carefully analyzing what is asked in the original prompt.

- Original Prompt:
You are a web developer architect with a good knowledge of how to create database requirements/models to create a web application. Also, you have very good knowledge of how the job search portals work.
We need to create a new job search portal where recruiters will add information about candidates, their CVs in PDF/docx format.

Create the data model definition in a markdown file with all the tables, fields, relations, etc. needed to create this kind of portal. Also, include a mermaid diagram to better understand the relations between tables.

# Data model creation prompt

Role: Act as a Senior Lead Database Architect and Full-Stack Web Expert specializing in high-traffic Recruitment Technology (RecTech) platforms. You have deep expertise in designing scalable, normalized relational databases and a comprehensive understanding of the job board ecosystem (e.g., LinkedIn, Indeed, Greenhouse).

Context:
We are building a specialized job search portal. Unlike traditional boards, this platform prioritizes a recruiter-centric workflow where recruiters manage candidate profiles, upload resumes (PDF/DOCX), and track candidate progress.

Objective:
Design a robust, scalable relational database schema (SQL-based) that supports the core functionality of this portal.

Requirements & Specifications:

Core Entities: Define tables for Users (Recruiters/Candidates),  Candidate Profiles, work experience, Documents (CV metadata/storage paths), Jobs, Applications, Companies and interview process

Detailed Attributes: For each table, include:

Primary Keys (PK) and Foreign Keys (FK).

Data types (e.g., UUIDs for IDs, JSONB for flexible metadata, Timestamps).

Constraints (Not Null, Unique, etc.).

Relationships: Clearly define 1:1, 1:N, and M:N relationships (e.g., a candidate applying to multiple jobs).

File Management: stored localy in the same backed server, so we need to include the file path in the database.

Normalization: Ensure the model follows 3rd Normal Form (3NF) while maintaining performance for search queries.

Output Format:

Markdown Documentation: A well-organized technical spec listing all tables and fields.

Mermaid.js Diagram: An Entity-Relationship Diagram (ERD) visualizing the architecture.

Brief Architectural Notes: Users could be of three different types: candidates, recruiters or companies.

Why this version works better:
Domain Specificity: It asks for "RecTech" expertise, which triggers the AI to think about specific features like resume parsing fields or application tracking statuses.

Technical Rigor: By specifying UUIDs, JSONB, and 3NF, you ensure the output isn't just a "beginner" schema but something production-ready.

Clarity on Files: It explicitly asks how to handle the PDF/Docx files, preventing the AI from just making a "resume" text field.

# Pasos siguientes

A partir de este punto empecé a crear historias en la carpeta tickets/origigal. Las refiné usando /enrich-us y, posteriormente, las implementé usando los comandos de open spec.