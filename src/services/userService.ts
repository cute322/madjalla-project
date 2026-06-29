import { supabase } from '../config/supabase';
import type { User } from '../types';

const TABLE_NAME = 'profiles';

export const createUser = async (userData: { email: string; password: string; displayName: string; role: string; permissions?: string[] }) => {
  // 1. Create user in Supabase Auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: userData.email,
    password: userData.password,
  });

  if (authError) throw authError;
  if (!authData.user) throw new Error('User creation failed');

  // 2. Create profile in our 'profiles' table
  const { error: profileError } = await supabase
    .from(TABLE_NAME)
    .insert([
      {
        id: authData.user.id,
        email: userData.email,
        display_name: userData.displayName,
        role: userData.role,
        permissions: userData.permissions,
      }
    ]);

  if (profileError) throw profileError;

  return {
    uid: authData.user.id,
    email: userData.email,
    displayName: userData.displayName,
    role: userData.role as any,
    permissions: userData.permissions,
    createdAt: new Date().toISOString(),
  } as User;
};

export const getUsers = async (): Promise<User[]> => {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching users:', error);
    return [];
  }

  return data.map(u => ({
    uid: u.id,
    email: u.email,
    displayName: u.display_name,
    role: u.role,
    permissions: u.permissions,
    createdAt: u.created_at,
  })) as User[];
};

export const getUserById = async (uid: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select('*')
    .eq('id', uid)
    .single();

  if (error) {
    console.error('Error fetching user:', error);
    return null;
  }

  return {
    uid: data.id,
    email: data.email,
    displayName: data.display_name,
    role: data.role,
    permissions: data.permissions,
    createdAt: data.created_at,
  } as User;
};

export const deleteUser = async (uid: string) => {
  // Note: For security, Supabase doesn't allow deleting auth users from client easily
  // This usually deletes only the profile. For full deletion, you'd use a Service Role.
  const { error } = await supabase
    .from(TABLE_NAME)
    .delete()
    .eq('id', uid);

  if (error) throw error;
};
