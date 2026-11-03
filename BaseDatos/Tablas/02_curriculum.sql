drop table if exists
	egresados_idiomas, proyectos_portafolio, egresados_habilidades,
	habilidades
cascade;

create table habilidades (
	id_habilidad serial primary key,
	nombre varchar(80) not null,
	categoria varchar(30) not null,
	activa boolean not null default true,
	constraint uq_nombre_habilidad unique (nombre),
	constraint check_categoria_habilidad check (categoria in ('tecnica', 'blanda', 'herramienta'))
	);

create table egresados_habilidades (
	id_egresado int,
	id_habilidad int,
	anios_experiencia decimal(3,1) not null,
	nivel varchar(15) not null,
	primary key (id_egresado, id_habilidad),
	constraint check_anios_experiencia check (anios_experiencia >= 0),
	constraint check_nivel_habilidad check (nivel in ('basico', 'intermedio', 'avanzado')),

	constraint fk_egresados_habilidades_egresado
		foreign key (id_egresado)
		references egresados(id_egresado)
		on delete cascade,

	constraint fk_egresados_habilidades_habilidad
		foreign key (id_habilidad)
		references habilidades(id_habilidad)
	);

create table proyectos_portafolio (
	id_proyecto serial primary key,
	id_egresado int not null,
	titulo varchar(120) not null,
	descripcion text,
	enlace_proyecto varchar(255),
	fecha_inicio date,
	fecha_fin date,

	constraint fk_proyectos_portafolio_egresado
		foreign key (id_egresado)
		references egresados(id_egresado)
		on delete cascade
	);

create table egresados_idiomas (
	id_egresado int,
	idioma varchar(40),
	nivel varchar(15) not null,
	primary key (id_egresado, idioma),
	constraint check_nivel_idioma check (nivel in ('basico', 'intermedio', 'avanzado', 'nativo')),

	constraint fk_egresados_idiomas_egresado
		foreign key (id_egresado)
		references egresados(id_egresado)
		on delete cascade
	);
