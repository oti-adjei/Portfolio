import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import AdminLayout from '../../../../components/admin/AdminLayout';
import { Button, Field, ImageField, PageHeader, StatusBadge } from '../../../../components/admin/ui';
import { useContent } from '../../../../admin/contexts/AdminContentContext';
import type { Project, ProjectStatus } from '../../../../types/siteContent';
import ImportFromUrl from '../../../../components/admin/projects/ImportFromUrl';
import GalleryTools from '../../../../components/admin/projects/GalleryTools';
import { IMAGE_TYPE_OPTIONS, STATUS_OPTIONS, type ImageType } from '../../../../components/admin/projects/imageTypes';

export default function EditProject() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { content, isLoading, createProject, updateProject, deleteProject } = useContent();

  const [activeTab, setActiveTab] = useState<'basic' | 'overview' | 'details' | 'gallery'>('basic');
  const [project, setProject] = useState<Project | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Determine if this is a new project
  const isNewProject = !id || id === 'new';

  // ------------------------------------------------------------
  // Initialise project (new or existing)
  // ------------------------------------------------------------
  useEffect(() => {
    if (isNewProject) {
      // Template for a new project
      setProject({
        id: crypto.randomUUID(),
        title: '',
        category: 'web',
        year: new Date().getFullYear().toString(),
        // Empty rather than a placeholder URL, so ImageField prompts for a real upload.
        // This previously pointed at a readdy.ai generated-image URL left over from the
        // original scaffold, which shipped a third-party hotlink on every new project.
        thumbnail: {
          url: '',
          alt: '',
        },
        tags: [],
        links: [],
        overview: {
          description: '',
          client: '',
          duration: '',
          role: '',
        },
        details: {
          challenge: '',
          solution: '',
          results: [],
        },
        gallery: { images: [] },
        // New projects start as drafts: publishing an empty project would put a blank
        // card on the live site the moment it is created.
        published: false,
        featured: false,
        status: 'building',
        iconUrl: '',
        accentColor: '',
      });
    } else {
      const existingProject = content.projects.find((p) => String(p.id) === String(id));
      if (existingProject) {
        setProject(existingProject);
      } else if (!isLoading) {
        navigate('/admin/projects');
      }
    }
  }, [id, isNewProject, content.projects, isLoading, navigate]);

  // ------------------------------------------------------------
  // Save handler with basic validation & error handling
  // ------------------------------------------------------------
  const handleSave = async () => {
    if (!project) return;

    setIsSaving(true);

    // Simple required‑field validation
    if (!project.title.trim()) {
      alert('Please enter a project title');
      setIsSaving(false);
      return;
    }

    try {
      if (isNewProject) {
        await createProject(project);
      } else {
        await updateProject(project);
      }
      navigate('/admin/projects');
    } catch (error) {
      console.error('Error saving project:', error);
      alert('Failed to save the project. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // ------------------------------------------------------------
  // Delete handler (only for existing projects)
  // ------------------------------------------------------------
  const handleDelete = async () => {
    if (!project || isNewProject) return;

    try {
      await deleteProject(String(project.id));
      navigate('/admin/projects');
    } catch (error) {
      console.error('Error deleting project:', error);
      alert('Failed to delete the project. Please try again.');
    }
  };

  // ------------------------------------------------------------
  // Tag helpers
  // ------------------------------------------------------------
  const addTag = () => {
    if (!project) return;
    setProject({ ...project, tags: [...project.tags, ''] });
  };

  const updateTag = (index: number, value: string) => {
    if (!project) return;
    const newTags = [...project.tags];
    newTags[index] = value;
    setProject({ ...project, tags: newTags });
  };

  const removeTag = (index: number) => {
    if (!project) return;
    setProject({ ...project, tags: project.tags.filter((_, i) => i !== index) });
  };

  // ------------------------------------------------------------
  // Result helpers (project.details.results)
  // ------------------------------------------------------------
  const addResult = () => {
    if (!project) return;
    setProject({
      ...project,
      details: {
        ...project.details,
        results: [...project.details.results, ''],
      },
    });
  };

  const updateResult = (index: number, value: string) => {
    if (!project) return;
    const newResults = [...project.details.results];
    newResults[index] = value;
    setProject({
      ...project,
      details: { ...project.details, results: newResults },
    });
  };

  const removeResult = (index: number) => {
    if (!project) return;
    setProject({
      ...project,
      details: {
        ...project.details,
        results: project.details.results.filter((_, i) => i !== index),
      },
    });
  };

  // ------------------------------------------------------------
  // Gallery helpers
  // ------------------------------------------------------------
  const addGalleryImage = () => {
    if (!project) return;
    // Empty, so the ImageField prompts for an upload. This used to insert a readdy.ai
    // generated-image URL left over from the original scaffold.
    setProject({
      ...project,
      gallery: { images: [...project.gallery.images, { url: '', caption: '', type: 'web' }] },
    });
  };

  const setGalleryImageType = (index: number, type: ImageType) => {
    if (!project) return;
    const newImages = [...project.gallery.images];
    newImages[index] = { ...newImages[index], type };
    setProject({ ...project, gallery: { images: newImages } });
  };

  const updateGalleryImage = (index: number, field: 'url' | 'caption', value: string) => {
    if (!project) return;
    const newImages = [...project.gallery.images];
    newImages[index] = { ...newImages[index], [field]: value };
    setProject({ ...project, gallery: { images: newImages } });
  };

  const removeGalleryImage = (index: number) => {
    if (!project) return;
    setProject({
      ...project,
      gallery: { images: project.gallery.images.filter((_, i) => i !== index) },
    });
  };

  const moveGalleryImage = (index: number, direction: 'up' | 'down') => {
    if (!project) return;
    const newImages = [...project.gallery.images];
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= newImages.length) return;
    [newImages[index], newImages[newIndex]] = [newImages[newIndex], newImages[index]];
    setProject({ ...project, gallery: { images: newImages } });
  };

  // ------------------------------------------------------------
  // Render
  // ------------------------------------------------------------
  if (!project) return null;

  const addLink = () => {
    setProject({ ...project, links: [...(project.links ?? []), { label: '', url: '' }] });
  };

  const updateLink = (index: number, field: 'label' | 'url', value: string) => {
    const links = [...(project.links ?? [])];
    links[index] = { ...links[index], [field]: value };
    setProject({ ...project, links });
  };

  const removeLink = (index: number) => {
    setProject({ ...project, links: (project.links ?? []).filter((_, i) => i !== index) });
  };

  const tabs: { id: typeof activeTab; label: string; icon: string }[] = [
    { id: 'basic', label: 'Basic Info', icon: 'ri-information-line' },
    { id: 'overview', label: 'Overview', icon: 'ri-file-text-line' },
    { id: 'details', label: 'Details', icon: 'ri-list-check' },
    { id: 'gallery', label: 'Gallery', icon: 'ri-gallery-line' },
  ];

  return (
    <AdminLayout>
      <div className="max-w-5xl mx-auto">
        <PageHeader
          eyebrow={isNewProject ? 'New' : 'Editing'}
          title={isNewProject ? 'New project' : 'Edit project'}
          description={project.title || 'Untitled project'}
          actions={
            <>
              <StatusBadge status={project.published ? 'published' : 'draft'} />
              <Link to="/admin/projects">
                <Button icon="ri-arrow-left-line">Back</Button>
              </Link>
              {!isNewProject && (
                <Button variant="danger" icon="ri-delete-bin-line" onClick={() => setShowDeleteConfirm(true)}>
                  Delete
                </Button>
              )}
              <Button
                icon={project.published ? 'ri-eye-off-line' : 'ri-eye-line'}
                onClick={() => setProject({ ...project, published: !project.published })}
              >
                {project.published ? 'Unpublish' : 'Publish'}
              </Button>
              <Button variant="primary" icon="ri-save-line" loading={isSaving} onClick={() => void handleSave()}>
                {isSaving ? 'Saving\u2026' : 'Save project'}
              </Button>
            </>
          }
        />

        {/* Tabs */}
        <div className="bg-white rounded-2xl ring-1 ring-black/5 mb-6">
          <div className="flex border-b border-gray-200 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 whitespace-nowrap px-5 py-3.5 text-[13px] font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-signal border-b-2 border-signal'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <i className={`${tab.icon} mr-2`}></i>
                {tab.label}
              </button>
            ))}
          </div>

          <div className="p-8">
            {/* ---------- Basic Info ---------- */}
            {activeTab === 'basic' && (
              <div className="space-y-6">
                <ImportFromUrl project={project} onApply={setProject} />

                <Field
                  label="Project Title"
                  value={project.title}
                  onChange={(value) => setProject({ ...project, title: value })}
                  placeholder="Enter project title"
                  required
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                      Category
                    </label>
                    {/* Free text with suggestions — categories are plain TEXT in the DB and
                        the public works filters derive from whatever projects use, so any
                        new value typed here just works. */}
                    <input
                      value={project.category}
                      onChange={(e) =>
                        setProject({ ...project, category: e.target.value })
                      }
                      list="existing-categories"
                      placeholder="e.g. Web, Mobile, Open Source"
                      className="w-full px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-signal/50"
                    />
                    <datalist id="existing-categories">
                      {Array.from(
                        new Set(content?.projects.map((p) => p.category).filter(Boolean)),
                      ).map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>

                  <Field
                    label="Year"
                    value={project.year}
                    onChange={(value) => setProject({ ...project, year: value })}
                    placeholder="2024"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Field
                    as="select"
                    label="Status"
                    value={project.status ?? 'shipped'}
                    onChange={(value) => setProject({ ...project, status: value as ProjectStatus })}
                    options={STATUS_OPTIONS}
                    hint="Shown on the works page so visitors can tell what's live, in progress or a side experiment."
                  />
                  <div>
                    <span className="block text-[12px] font-medium text-gray-700 mb-1.5">Selected</span>
                    <label className="flex items-start gap-3 px-4 py-2.5 rounded-xl ring-1 ring-gray-200 bg-white cursor-pointer">
                      <input
                        type="checkbox"
                        className="mt-0.5"
                        checked={project.featured ?? false}
                        onChange={(e) => setProject({ ...project, featured: e.target.checked })}
                      />
                      <span className="text-[13px] text-gray-700">
                        Feature in Selected
                        <span className="block text-[12px] text-gray-400">The bento at the top of /works. Aim for five or six.</span>
                      </span>
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-[1fr_1fr] gap-6">
                  <ImageField
                    label="Icon"
                    value={project.iconUrl ?? ''}
                    onChange={(value) => setProject({ ...project, iconUrl: value })}
                    aspectRatio="1/1"
                    hint="Square app icon or logo. Leave empty for a lettered tile."
                  />
                  <div className="space-y-1.5">
                    <label htmlFor="accent-color" className="block text-[12px] font-medium text-gray-700">
                      Card colour
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        id="accent-color"
                        type="color"
                        value={project.accentColor || '#E5EAE3'}
                        onChange={(e) => setProject({ ...project, accentColor: e.target.value })}
                        className="h-10 w-14 rounded-lg ring-1 ring-gray-200 bg-white cursor-pointer"
                      />
                      <span className="text-[13px] text-gray-600 font-mono">{project.accentColor || 'From category'}</span>
                      {project.accentColor ? (
                        <Button size="sm" variant="ghost" onClick={() => setProject({ ...project, accentColor: '' })}>
                          Reset
                        </Button>
                      ) : null}
                    </div>
                    <p className="text-[12px] text-gray-400">Tint behind the icon on cards and the project page header. Keep it soft.</p>
                  </div>
                </div>

                <ImageField
                  label="Thumbnail Image"
                  value={project.thumbnail.url}
                  onChange={(value) => setProject({ ...project, thumbnail: { ...project.thumbnail, url: value } })}
                  aspectRatio="4/3"
                />

                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                    Tags
                  </label>
                  <div className="space-y-3">
                    {project.tags.map((tag, index) => (
                      <div key={index} className="flex gap-3">
                        <input
                          type="text"
                          value={tag}
                          onChange={(e) => updateTag(index, e.target.value)}
                          placeholder="Enter tag"
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-signal/50"
                        />
                        <button
                          onClick={() => removeTag(index)}
                          className="w-10 h-10 flex items-center justify-center rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addTag}
                      className="w-full px-4 py-2.5 border border-dashed border-gray-300 rounded-xl text-[13px] text-gray-500 hover:border-signal hover:text-signal transition-colors"
                    >
                      <i className="ri-add-line mr-2"></i>
                      Add Tag
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- Overview ---------- */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <Field as="textarea"
                  label="Description"
                  value={project.overview.description}
                  onChange={(value) =>
                    setProject({
                      ...project,
                      overview: { ...project.overview, description: value },
                    })
                  }
                  placeholder="Brief description of the project"
                  rows={4}
                />

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  <Field
                    label="Client"
                    value={project.overview.client}
                    onChange={(value) =>
                      setProject({
                        ...project,
                        overview: { ...project.overview, client: value },
                      })
                    }
                    placeholder="Client name"
                  />

                  <Field
                    label="Duration"
                    value={project.overview.duration}
                    onChange={(value) =>
                      setProject({
                        ...project,
                        overview: { ...project.overview, duration: value },
                      })
                    }
                    placeholder="3 months"
                  />

                  <Field
                    label="Role"
                    value={project.overview.role}
                    onChange={(value) =>
                      setProject({
                        ...project,
                        overview: { ...project.overview, role: value },
                      })
                    }
                    placeholder="Lead Designer"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                    Links
                  </label>
                  <p className="text-[12px] text-gray-400 mb-2">
                    Live site, GitHub, an APK or store listing. The icon and prominence are
                    chosen from the URL — a .apk or /releases/download/ link renders as a
                    filled download button.
                  </p>
                  <div className="space-y-3">
                    {(project.links ?? []).map((link, index) => (
                      <div key={index} className="flex gap-3">
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) => updateLink(index, 'label', e.target.value)}
                          placeholder="Live site"
                          aria-label={`Link ${index + 1} label`}
                          className="w-40 px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-signal/50"
                        />
                        <input
                          type="url"
                          value={link.url}
                          onChange={(e) => updateLink(index, 'url', e.target.value)}
                          placeholder="https://…"
                          aria-label={`Link ${index + 1} URL`}
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-signal/50"
                        />
                        <button
                          type="button"
                          onClick={() => removeLink(index)}
                          aria-label={`Remove link ${index + 1}`}
                          className="w-10 h-10 shrink-0 flex items-center justify-center rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addLink}
                      className="w-full px-4 py-2.5 border border-dashed border-gray-300 rounded-xl text-[13px] text-gray-500 hover:border-signal hover:text-signal transition-colors"
                    >
                      <i className="ri-add-line mr-2"></i>
                      Add Link
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- Details ---------- */}
            {activeTab === 'details' && (
              <div className="space-y-6">
                <Field as="textarea"
                  label="Challenge"
                  value={project.details.challenge}
                  onChange={(value) =>
                    setProject({
                      ...project,
                      details: { ...project.details, challenge: value },
                    })
                  }
                  placeholder="Describe the main challenge or problem"
                  rows={4}
                />

                <Field as="textarea"
                  label="Solution"
                  value={project.details.solution}
                  onChange={(value) =>
                    setProject({
                      ...project,
                      details: { ...project.details, solution: value },
                    })
                  }
                  placeholder="Explain how you solved the problem"
                  rows={4}
                />

                <div>
                  <label className="block text-[12px] font-medium text-gray-700 mb-1.5">
                    Results
                  </label>
                  <div className="space-y-3">
                    {project.details.results.map((result, index) => (
                      <div key={index} className="flex gap-3">
                        <input
                          type="text"
                          value={result}
                          onChange={(e) => updateResult(index, e.target.value)}
                          placeholder="Enter result or achievement"
                          className="flex-1 px-4 py-2.5 rounded-xl bg-white ring-1 ring-gray-200 text-[13px] placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-signal/50"
                        />
                        <button
                          onClick={() => removeResult(index)}
                          className="w-10 h-10 flex items-center justify-center rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={addResult}
                      className="w-full px-4 py-2.5 border border-dashed border-gray-300 rounded-xl text-[13px] text-gray-500 hover:border-signal hover:text-signal transition-colors"
                    >
                      <i className="ri-add-line mr-2"></i>
                      Add Result
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- Gallery ---------- */}
            {activeTab === 'gallery' && (
              <div className="space-y-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex gap-3">
                    <i className="ri-information-line text-blue-600 text-lg"></i>
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-1">Gallery Images</p>
                      <p>
                        Add images to showcase your project. You can reorder them by using the
                        up/down arrows.
                      </p>
                    </div>
                  </div>
                </div>

                <GalleryTools
                  siteUrl={project.links?.[0]?.url ?? ''}
                  onAdd={(images) =>
                    setProject({ ...project, gallery: { images: [...project.gallery.images, ...images] } })
                  }
                />

                <div className="space-y-4">
                  {project.gallery.images.map((image, index) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => moveGalleryImage(index, 'up')}
                            disabled={index === 0}
                            className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <i className="ri-arrow-up-line text-sm"></i>
                          </button>
                          <button
                            onClick={() => moveGalleryImage(index, 'down')}
                            disabled={index === project.gallery.images.length - 1}
                            className="w-8 h-8 flex items-center justify-center rounded border border-gray-300 hover:bg-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            <i className="ri-arrow-down-line text-sm"></i>
                          </button>
                        </div>

                        <div className="flex-1 space-y-4">
                          <ImageField
                            label={`Image ${index + 1}`}
                            value={image.url}
                            onChange={(value) => updateGalleryImage(index, 'url', value)}
                            aspectRatio="16/9"
                          />

                          <Field
                            as="select"
                            label="This image is"
                            value={image.type ?? 'web'}
                            onChange={(value) => setGalleryImageType(index, value as ImageType)}
                            options={IMAGE_TYPE_OPTIONS}
                          />

                          <Field
                            label="Caption (Optional)"
                            value={image.caption}
                            onChange={(value) => updateGalleryImage(index, 'caption', value)}
                            placeholder="Describe this image"
                          />
                        </div>

                        <button
                          onClick={() => removeGalleryImage(index)}
                          className="w-10 h-10 flex items-center justify-center rounded-lg border border-red-300 text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <i className="ri-delete-bin-line"></i>
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={addGalleryImage}
                    className="w-full px-4 py-3 border border-dashed border-gray-300 rounded-xl text-[13px] text-gray-500 hover:border-signal hover:text-signal transition-colors"
                  >
                    <i className="ri-add-line mr-2"></i>
                    Add Gallery Image
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl max-w-md w-full p-6">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-error-warning-line text-2xl text-red-600"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
                Delete Project?
              </h3>
              <p className="text-gray-600 text-center mb-6">
                Are you sure you want to delete &quot;{project.title}&quot;? This action cannot be
                undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-4 py-2.5 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors whitespace-nowrap"
                >
                  Delete Project
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
