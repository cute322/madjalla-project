import { supabase } from '../config/supabase';
import type { Article } from '../types';

const TABLE_NAME = 'articles';

export const createArticle = async (articleData: Omit<Article, 'id' | 'createdAt' | 'updatedAt' | 'views'>) => {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert([
      {
        title: articleData.title,
        slug: articleData.slug,
        content: articleData.content,
        category: articleData.category,
        image_url: articleData.coverImage,
        status: articleData.status,
        author_id: articleData.authorId,
        views: 0
      }
    ])
    .select();

  if (error) {
    console.error('Error creating article:', error);
    throw error;
  }

  if (!data || data.length === 0) {
    // This can happen if RLS policies prevent selecting the row after insertion
    return {
      id: 'temp-' + Date.now(),
      ...articleData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      views: 0
    } as Article;
  }

  const inserted = data[0];
  return {
    ...inserted,
    coverImage: inserted.image_url,
    authorId: inserted.author_id,
    createdAt: inserted.created_at,
    updatedAt: inserted.updated_at
  } as Article;
};

export const getArticles = async () => {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching articles:', error);
    return [];
  }

  return data.map(item => ({
    ...item,
    coverImage: item.image_url,
    authorId: item.author_id,
    createdAt: item.created_at,
    updatedAt: item.updated_at
  })) as Article[];
};

export const getPublishedArticles = async () => {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching published articles:', error);
    return [];
  }

  return data.map(item => ({
    ...item,
    coverImage: item.image_url,
    authorId: item.author_id,
    createdAt: item.created_at,
    updatedAt: item.updated_at
  })) as Article[];
};

export const getArticleById = async (id: string) => {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    console.error('Error fetching article by id:', error);
    return null;
  }

  return {
    ...data,
    coverImage: data.image_url,
    authorId: data.author_id,
    createdAt: data.created_at,
    updatedAt: data.updated_at
  } as Article;
};

export const updateArticle = async (id: string, articleData: Partial<Article>) => {
  const mappedData: any = { ...articleData };
  if (articleData.coverImage) mappedData.image_url = articleData.coverImage;
  if (articleData.authorId) mappedData.author_id = articleData.authorId;

  // Remove camelCase fields that are mapped
  delete mappedData.coverImage;
  delete mappedData.authorId;
  delete mappedData.createdAt;
  delete mappedData.updatedAt;

  const { error } = await supabase
    .from(TABLE_NAME)
    .update(mappedData)
    .eq('id', id);

  if (error) {
    console.error('Error updating article:', error);
    return false;
  }
  return true;
};

export const updateArticleStatus = async (id: string, status: Article['status']) => {
  const { error } = await supabase
    .from(TABLE_NAME)
    .update({ status, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) {
    console.error('Error updating status:', error);
    throw error;
  }
};

export const deleteArticle = async (id: string) => {
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Error deleting article:', error);
    throw error;
  }
};

// وظيفة لرفع الصور
export const uploadArticleImage = async (file: File) => {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}.${fileExt}`;
    const filePath = `articles/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('article-images')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (uploadError) {
      console.error('Storage upload error:', uploadError);
      throw new Error(`فشل رفع الصورة: ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from('article-images')
      .getPublicUrl(filePath);

    if (!data?.publicUrl) {
      throw new Error('فشل الحصول على رابط الصورة العام');
    }

    return data.publicUrl;
  } catch (error: any) {
    console.error('Error in uploadArticleImage:', error);
    throw error;
  }
};
