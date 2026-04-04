import React from 'react';

const CollegeForm = ({ form, setForm, handleSubmit, saving, editing, onCancel }) => {
    return (
        <form onSubmit={handleSubmit} className="space-y-4 w-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Name</label>
                    <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Location</label>
                    <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" required />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Annual Fees (₹)</label>
                    <input type="number" value={form.fees} onChange={(e) => setForm({ ...form, fees: e.target.value })} className="input-field" required min="0" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Rating (0-5)</label>
                    <input type="number" value={form.rating} onChange={(e) => setForm({ ...form, rating: e.target.value })} className="input-field" required min="0" max="5" step="0.1" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">Description (Quick Summary)</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field resize-none" rows={2} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Detailed Overview</label>
                    <textarea value={form.overview} onChange={(e) => setForm({ ...form, overview: e.target.value })} className="input-field resize-none" rows={3} placeholder="Longer description for the About section..." />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Key Highlights (comma-separated)</label>
                    <textarea value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} className="input-field resize-none" rows={3} placeholder="NIRF Ranked, Global Collaborations, 100% Placements..." />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">Courses (comma-separated)</label>
                <input value={form.courses} onChange={(e) => setForm({ ...form, courses: e.target.value })} className="input-field" placeholder="Computer Science, Mechanical, MBA..." required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Image URL</label>
                    <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className="input-field" placeholder="https://..." />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Virtual Tour Link</label>
                    <input value={form.virtualTourLink} onChange={(e) => setForm({ ...form, virtualTourLink: e.target.value })} className="input-field" placeholder="https://..." />
                </div>
            </div>

            <h3 className="text-lg font-bold text-dark-900 mt-6 pt-4 border-t border-gray-100 mb-2">Gallery Images (Tour Images)</h3>
            <div className="space-y-3">
                {form.tourImages.map((imageUrl, index) => (
                    <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <div className="flex-1">
                            <input value={imageUrl} onChange={(e) => {
                                const newImages = [...form.tourImages];
                                newImages[index] = e.target.value;
                                setForm({ ...form, tourImages: newImages });
                            }} className="input-field" placeholder="Image URL (e.g. https://...)" />
                        </div>
                        <button type="button" onClick={() => {
                            const newImages = form.tourImages.filter((_, i) => i !== index);
                            setForm({ ...form, tourImages: newImages });
                        }} className="w-10 h-10 flex-shrink-0 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 flex items-center justify-center">✕</button>
                    </div>
                ))}
                <button type="button" onClick={() => {
                    setForm({ ...form, tourImages: [...form.tourImages, ''] });
                }} className="text-sm font-medium text-primary-600 hover:text-primary-700">+ Add another image</button>
            </div>

            <h3 className="text-lg font-bold text-dark-900 mt-6 pt-4 border-t border-gray-100">College Statistics</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Established Year</label>
                    <input type="number" value={form.established} onChange={(e) => setForm({ ...form, established: e.target.value })} className="input-field" placeholder="1995" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Ownership</label>
                    <select value={form.ownership} onChange={(e) => setForm({ ...form, ownership: e.target.value })} className="input-field">
                        <option value="Private">Private</option>
                        <option value="Government">Government</option>
                        <option value="Deemed">Deemed</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Total Students</label>
                    <input value={form.students} onChange={(e) => setForm({ ...form, students: e.target.value })} className="input-field" placeholder="15,000+" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Campus Size (Acres)</label>
                    <input value={form.campusSize} onChange={(e) => setForm({ ...form, campusSize: e.target.value })} className="input-field" placeholder="150 Acres" />
                </div>
            </div>

            <h3 className="text-lg font-bold text-dark-900 mt-6 pt-4 border-t border-gray-100">Admission & Placements</h3>
            <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">Admission Process (Each step on new line)</label>
                <textarea value={form.admissionProcess} onChange={(e) => setForm({ ...form, admissionProcess: e.target.value })} className="input-field resize-none" rows={3} placeholder="1. Fill Application Form&#10;2. Appear for Entrance Test&#10;3. Personal Interview..." />
            </div>

            <h3 className="text-lg font-bold text-dark-900 mt-6 pt-4 border-t border-gray-100">Academic & Financial Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Accreditation</label>
                    <input value={form.accreditation} onChange={(e) => setForm({ ...form, accreditation: e.target.value })} className="input-field" placeholder="NAAC A+" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Ranking</label>
                    <input value={form.ranking} onChange={(e) => setForm({ ...form, ranking: e.target.value })} className="input-field" placeholder="Top 100 NIRF" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">India Ranking (Number)</label>
                    <input type="number" value={form.indiaRanking} onChange={(e) => setForm({ ...form, indiaRanking: e.target.value })} className="input-field" placeholder="e.g. 65" min="1" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Global Ranking (Number)</label>
                    <input type="number" value={form.globalRanking} onChange={(e) => setForm({ ...form, globalRanking: e.target.value })} className="input-field" placeholder="e.g. 1000" min="1" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Hostel Availability</label>
                    <select value={form.hostel} onChange={(e) => setForm({ ...form, hostel: e.target.value })} className="input-field">
                        <option value="Yes">Yes</option>
                        <option value="No">No</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Placement Rate</label>
                    <input value={form.placementRate} onChange={(e) => setForm({ ...form, placementRate: e.target.value })} className="input-field" placeholder="95%+" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Highest Package</label>
                    <input value={form.highestPackage} onChange={(e) => setForm({ ...form, highestPackage: e.target.value })} className="input-field" placeholder="₹45 LPA" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-dark-700 mb-1">Average Package</label>
                    <input value={form.averagePackage} onChange={(e) => setForm({ ...form, averagePackage: e.target.value })} className="input-field" placeholder="₹8.5 LPA" />
                </div>
            </div>
            <div>
                <label className="block text-sm font-medium text-dark-700 mb-1">Top Recruiters (comma-separated)</label>
                <input value={form.recruiters} onChange={(e) => setForm({ ...form, recruiters: e.target.value })} className="input-field" placeholder="Google, Microsoft, Amazon, TATA..." />
            </div>

            <h3 className="text-lg font-bold text-dark-900 mt-6 pt-4 border-t border-gray-100 mb-2">Category Cutoffs</h3>
            <div className="space-y-3">
                {form.cutoffs.map((cutoff, index) => (
                    <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <div className="flex-1">
                            <input value={cutoff.category} onChange={(e) => {
                                const newCutoffs = [...form.cutoffs];
                                newCutoffs[index].category = e.target.value;
                                setForm({ ...form, cutoffs: newCutoffs });
                            }} className="input-field" placeholder="Category (e.g. General, OBC)" />
                        </div>
                        <div className="flex-1">
                            <input value={cutoff.score} onChange={(e) => {
                                const newCutoffs = [...form.cutoffs];
                                newCutoffs[index].score = e.target.value;
                                setForm({ ...form, cutoffs: newCutoffs });
                            }} className="input-field" placeholder="Cutoff Score/Rank" />
                        </div>
                        <button type="button" onClick={() => {
                            const newCutoffs = form.cutoffs.filter((_, i) => i !== index);
                            setForm({ ...form, cutoffs: newCutoffs });
                        }} className="w-10 h-10 flex-shrink-0 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 flex items-center justify-center">✕</button>
                    </div>
                ))}
                <button type="button" onClick={() => {
                    setForm({ ...form, cutoffs: [...form.cutoffs, { category: '', score: '' }] });
                }} className="text-sm font-medium text-primary-600 hover:text-primary-700">+ Add another cutoff</button>
            </div>

            <h3 className="text-lg font-bold text-dark-900 mt-6 pt-4 border-t border-gray-100 mb-2">Dynamic Courses</h3>
            <div className="space-y-3">
                {form.dynamicCourses.map((course, index) => (
                    <div key={index} className="flex gap-2 items-start bg-gray-50 p-3 rounded-xl border border-gray-200">
                        <div className="flex-1">
                            <input value={course.name} onChange={(e) => {
                                const newCourses = [...form.dynamicCourses];
                                newCourses[index].name = e.target.value;
                                setForm({ ...form, dynamicCourses: newCourses });
                            }} className="input-field" placeholder="Course Name (e.g., B.Tech CSE)" />
                        </div>
                        <div className="w-24">
                            <input type="number" value={course.duration} onChange={(e) => {
                                const newCourses = [...form.dynamicCourses];
                                newCourses[index].duration = e.target.value;
                                setForm({ ...form, dynamicCourses: newCourses });
                            }} className="input-field" placeholder="Years" />
                        </div>
                        <div className="w-32">
                            <input type="number" value={course.annualFee} onChange={(e) => {
                                const newCourses = [...form.dynamicCourses];
                                newCourses[index].annualFee = e.target.value;
                                setForm({ ...form, dynamicCourses: newCourses });
                            }} className="input-field" placeholder="Fee (₹)" />
                        </div>
                        <button type="button" onClick={() => {
                            const newCourses = form.dynamicCourses.filter((_, i) => i !== index);
                            setForm({ ...form, dynamicCourses: newCourses });
                        }} className="w-10 h-10 flex-shrink-0 bg-red-50 text-red-500 rounded-lg hover:bg-red-100 flex items-center justify-center">✕</button>
                    </div>
                ))}
                <button type="button" onClick={() => {
                    setForm({ ...form, dynamicCourses: [...form.dynamicCourses, { name: '', duration: '', annualFee: '' }] });
                }} className="text-sm font-medium text-primary-600 hover:text-primary-700">+ Add another course</button>
            </div>

            <div className="flex gap-3 pt-6 border-t border-gray-100 mt-6 pb-2">
                <button type="submit" className="btn-primary flex-1" disabled={saving}>
                    {saving ? 'Saving...' : editing ? 'Update College' : 'Submit College'}
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className="btn-secondary flex-1 py-3 bg-gray-100 rounded-xl font-bold flex items-center justify-center transition-colors shadow-sm text-gray-700 hover:bg-gray-200">
                        Cancel
                    </button>
                )}
            </div>
        </form>
    );
};

export default CollegeForm;
